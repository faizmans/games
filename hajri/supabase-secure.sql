-- Run after supabase.sql. Keeps server-side backups that app users cannot read, change or delete.
create table if not exists public.app_state_history (
  id bigint generated always as identity primary key,
  owner uuid not null,
  data jsonb not null,
  saved_at timestamptz not null default now()
);
alter table public.app_state_history enable row level security;
revoke all on public.app_state_history from anon, authenticated;
create index if not exists app_state_history_owner on public.app_state_history (owner, id desc);

create or replace function public.keep_history() returns trigger
language plpgsql security definer set search_path = '' as $$
declare newest timestamptz;
begin
  select max(saved_at) into newest from public.app_state_history where owner = old.owner;
  -- Save the previous version every hour, and always before something is removed or a sensitive value changes
  if newest is null or newest < now() - interval '1 hour'
     or old.data->'upi' is distinct from new.data->'upi'
     or old.data->'pins' is distinct from new.data->'pins'
     -- a student, batch or teacher disappears
     or exists (select 1 from (values ('students'),('batches'),('teachers')) k(name),
                  jsonb_array_elements(coalesce(old.data->k.name,'[]')) o
                where not exists (select 1 from jsonb_array_elements(coalesce(new.data->k.name,'[]')) n
                                  where n->'id' = o->'id'))
     -- a fee disappears, its amount changes, or a paid fee stops being paid
     or exists (select 1 from jsonb_array_elements(old.data->'fees') o
                where not exists (select 1 from jsonb_array_elements(new.data->'fees') n
                  where n->'id' = o->'id' and n->'amount' is not distinct from o->'amount'
                    and n->'amt' is not distinct from o->'amt'
                    and (o->>'status' <> 'paid' or n->>'status' = 'paid')))
     -- an attendance mark disappears or changes
     or exists (select 1 from jsonb_each(coalesce(old.data->'attendance','{}')) d, jsonb_each(d.value) m
                where new.data->'attendance'->d.key->m.key is distinct from m.value) then
    insert into public.app_state_history (owner, data) values (old.owner, old.data);
    -- Keep the newest 10, plus the first backup of each day for 14 days
    delete from public.app_state_history h where h.owner = old.owner
      and h.id not in (select id from public.app_state_history where owner = old.owner order by id desc limit 10)
      and h.id not in (select min(id) from public.app_state_history
                       where owner = old.owner and saved_at > now() - interval '14 days'
                       group by saved_at::date);
  end if;
  return new;
end $$;
revoke execute on function public.keep_history() from public, anon, authenticated;

drop trigger if exists keep_history on public.app_state;
create trigger keep_history before update on public.app_state
  for each row execute function public.keep_history();

-- Refuse broken or oversized data
alter table public.app_state drop constraint if exists app_state_shape;
alter table public.app_state add constraint app_state_shape check (
  coalesce(jsonb_typeof(data->'students') = 'array' and jsonb_typeof(data->'fees') = 'array'
    and jsonb_typeof(data->'batches') = 'array' and jsonb_typeof(data->'teachers') = 'array'
    and jsonb_typeof(data->'attendance') = 'object' and jsonb_typeof(data->'pins') = 'object', false)
  and octet_length(data::text) < 5000000) not valid;

-- To restore (run here in the SQL Editor):
--   select id, owner, saved_at, jsonb_array_length(data->'students') as students
--   from public.app_state_history order by id desc;
--   update public.app_state s set data = h.data, updated_at = now()
--   from public.app_state_history h where h.id = 123 and s.owner = h.owner;
