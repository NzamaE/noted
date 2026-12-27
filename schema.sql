-- Run once in the Supabase SQL Editor on a new project.

create table meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  meeting_date date not null default current_date,
  project text,
  notes text not null,
  summary text,
  created_at timestamptz not null default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid references meetings(id) on delete cascade,
  title text not null,
  owner text,
  due_date date,
  due_time time,
  planned_day date,
  priority text not null default 'medium'
    check (priority in ('high','medium','low')),
  estimate_minutes int,
  status text not null default 'open'
    check (status in ('open','done')),
  created_at timestamptz not null default now()
);

-- Row level security keeps the public key locked out.
alter table meetings enable row level security;
alter table tasks enable row level security;

-- Only the server's secret key can read and write.
grant usage on schema public to service_role;
grant select, insert, update, delete
  on public.meetings, public.tasks
  to service_role;