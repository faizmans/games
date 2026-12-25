create table if not exists public.app_state (
  owner uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_state enable row level security;
revoke all on public.app_state from anon;
grant select, insert, update on public.app_state to authenticated;
drop policy if exists "own class only" on public.app_state;
create policy "own class only" on public.app_state for all to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
