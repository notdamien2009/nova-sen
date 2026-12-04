-- Recorded migrations, already applied to the dedicated Golden Steps Supabase project.
-- Do not apply to NOVA Academy's database. Idempotent local reference only.
create table if not exists public.golden_steps_billing (
 user_id uuid primary key references auth.users(id) on delete cascade,
 trial_started_at timestamptz not null default now(),
 trial_ends_at timestamptz not null default (now() + interval '21 days'),
 stripe_customer_id text unique,
 constraint golden_steps_trial_order check(trial_ends_at > trial_started_at)
);
alter table public.golden_steps_billing enable row level security;
revoke all on public.golden_steps_billing from anon, authenticated;
grant select(user_id,trial_started_at,trial_ends_at) on public.golden_steps_billing to authenticated;
grant select,insert,update,delete on public.golden_steps_billing to service_role;
drop policy if exists golden_steps_billing_own on public.golden_steps_billing;
create policy golden_steps_billing_own on public.golden_steps_billing for select to authenticated using ((select auth.uid())=user_id);
alter table public.golden_steps_billing add column if not exists stripe_subscription_id text unique;
alter table public.golden_steps_billing add column if not exists paid_plan text check(paid_plan in ('single','multi'));
alter table public.golden_steps_billing add column if not exists paid_until timestamptz;
alter table public.golden_steps_billing add column if not exists checkout_session_id text;
alter table public.golden_steps_billing add column if not exists checkout_lock_until timestamptz;
grant insert(user_id) on public.golden_steps_billing to authenticated;
grant select(paid_plan,paid_until) on public.golden_steps_billing to authenticated;
drop policy if exists golden_steps_trial_start on public.golden_steps_billing;
create policy golden_steps_trial_start on public.golden_steps_billing for insert to authenticated with check ((select auth.uid())=user_id);
create or replace function public.golden_steps_trial_status()
returns table(trial_started_at timestamptz,trial_ends_at timestamptz,server_now timestamptz,paid_plan text,paid_until timestamptz)
language plpgsql security invoker set search_path='' as $$
begin
 if (select auth.uid()) is null then raise exception 'Authentication required' using errcode='42501'; end if;
 insert into public.golden_steps_billing(user_id) values ((select auth.uid())) on conflict(user_id) do nothing;
 return query select b.trial_started_at,b.trial_ends_at,now(),b.paid_plan,b.paid_until from public.golden_steps_billing b where b.user_id=(select auth.uid());
end $$;
revoke all on function public.golden_steps_trial_status() from public,anon;
grant execute on function public.golden_steps_trial_status() to authenticated;
