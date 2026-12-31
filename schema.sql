-- Noted: run once in the Supabase SQL Editor on a new project.
-- Then in Authentication settings: allow sign-ups ON, anonymous sign-ins ON,
-- confirm email OFF.

create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  meeting_date date not null default current_date,
  project text,
  notes text not null,
  summary text,
  created_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  meeting_id uuid references public.meetings(id) on delete cascade,
  title text not null,
  owner text,
  due_date date,
  due_time time,
  planned_day date,
  priority text not null default 'medium' check (priority in ('high','medium','low')),
  estimate_minutes int,
  status text not null default 'open' check (status in ('open','done')),
  created_at timestamptz not null default now()
);

create table public.plans (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null,
  items jsonb not null,
  primary key (user_id, day)
);

create table public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  used int not null default 1,
  primary key (user_id, day)
);

create index meetings_user_idx on public.meetings (user_id);
create index tasks_user_idx on public.tasks (user_id);
create index tasks_meeting_idx on public.tasks (meeting_id);

-- Each user can only touch their own rows.
alter table public.meetings enable row level security;
alter table public.tasks enable row level security;
alter table public.plans enable row level security;
alter table public.ai_usage enable row level security; -- no policy: function only

create policy "own meetings" on public.meetings for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own tasks" on public.tasks for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own plans" on public.plans for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.meetings, public.tasks to authenticated;
grant select, insert, update on public.plans to authenticated;

-- AI limits: 10 a day for demo users, 30 for accounts, 200 across the app.
create or replace function public.use_ai() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  max_uses int := case when (auth.jwt() ->> 'is_anonymous')::boolean then 10 else 30 end;
begin
  if auth.uid() is null then return false; end if;
  if (select coalesce(sum(used), 0) from public.ai_usage where day = current_date) >= 200 then
    return false;
  end if;
  insert into public.ai_usage as u (user_id) values (auth.uid())
  on conflict (user_id, day) do update set used = u.used + 1 where u.used < max_uses;
  return found;
end $$;

revoke execute on function public.use_ai() from public, anon;
grant execute on function public.use_ai() to authenticated;

-- Delete demo users (and their data) after about an hour.
create extension if not exists pg_cron;
select cron.schedule('delete-demo-users', '*/10 * * * *', $$
  delete from auth.users
  where is_anonymous and created_at < now() - interval '1 hour'
$$);

--- Goals: a new feature to track user goals and link tasks to them.
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  period text not null default 'month' check (period in ('week','month','quarter')),
  created_at timestamptz not null default now()
);
alter table public.goals enable row level security;
grant select, insert, update, delete on public.goals to authenticated;
create policy "own goals" on public.goals for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

alter table public.tasks
  add column goal_id uuid references public.goals(id) on delete set null,
  add column goal_reason text,
  add column completed_at timestamptz;