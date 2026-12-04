-- Applied to the dedicated Golden Steps project on 2026-12-04; do not rerun there.
create table public.parent_profiles (user_id uuid primary key references auth.users(id) on delete cascade,display_name text not null default '' check (char_length(display_name)<=80),created_at timestamptz not null default now());
create table public.family_workspace (user_id uuid primary key references auth.users(id) on delete cascade,snapshot jsonb not null check (jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=5000000),updated_at timestamptz not null default now());
alter table public.parent_profiles enable row level security;
alter table public.family_workspace enable row level security;
revoke all on public.parent_profiles,public.family_workspace from anon,authenticated;
grant select,insert,update,delete on public.parent_profiles,public.family_workspace to authenticated;
create policy parent_own on public.parent_profiles for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy workspace_own on public.family_workspace for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
-- Applied separately to existing Golden Steps project; included here for reproducibility.
alter table public.family_workspace add column if not exists revision integer not null default 1 check (revision > 0);
