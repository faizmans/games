-- Starting schema. Row security is on with no policies, so all client access is blocked until you add them.
create table institutes(id uuid primary key default gen_random_uuid(),name text not null,upi_id text,upi_payee_name text);
create table teachers(id uuid primary key default gen_random_uuid(),institute_id uuid not null references institutes,name text not null,user_id uuid unique);
create table batches(id uuid primary key default gen_random_uuid(),institute_id uuid not null references institutes,name text not null,start_time time,teacher_id uuid references teachers on delete set null);
create table students(id uuid primary key default gen_random_uuid(),institute_id uuid not null references institutes,name text not null,guardian_phone text,batch_id uuid references batches on delete set null);
create table attendance(institute_id uuid not null references institutes,student_id uuid references students,day date,status char(1) check(status in('P','A')),primary key(student_id,day));
create table invoices(id uuid primary key default gen_random_uuid(),institute_id uuid not null references institutes,student_id uuid not null references students,amount numeric not null check(amount>0),due date not null,status text not null default 'due' check(status in('due','check','paid')),utr text unique);
alter table institutes enable row level security;alter table students enable row level security;alter table attendance enable row level security;alter table invoices enable row level security;
alter table batches enable row level security;
alter table teachers enable row level security;
