-- SEN Connect weekly timetable.
-- Run this once in the NOVA SEN / Golden Steps Supabase project.
-- Do not run it on the NOVA Academy database.
-- After it succeeds, a parent's week is saved to their account as well as on the device.
-- Safe to run again.

create table if not exists public.sen_week_plans (
  user_id uuid not null references auth.users (id) on delete cascade,
  learner_id text not null,
  plan jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, learner_id),
  constraint sen_week_plans_learner_len check (char_length(learner_id) between 1 and 80),
  constraint sen_week_plans_plan_object check (jsonb_typeof(plan) = 'object' and octet_length(plan::text) <= 200000)
);

comment on table public.sen_week_plans is
  'One weekly SEN timetable per learner, owned by the signed-in parent. The plan is the week template plus which slots were marked done on each date.';

alter table public.sen_week_plans enable row level security;

revoke all on table public.sen_week_plans from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.sen_week_plans to authenticated;
grant select, insert, update, delete on table public.sen_week_plans to service_role;

drop policy if exists sen_week_plans_own on public.sen_week_plans;
create policy sen_week_plans_own
  on public.sen_week_plans
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create or replace function public.sen_week_plans_touch()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.sen_week_plans_touch() from public, anon, authenticated;

drop trigger if exists sen_week_plans_touch on public.sen_week_plans;
create trigger sen_week_plans_touch
  before insert or update on public.sen_week_plans
  for each row execute function public.sen_week_plans_touch();
