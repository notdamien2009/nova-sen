-- One-time developer owner for NOVA SEN.
-- Run this once in the NOVA SEN / Golden Steps Supabase project.
-- Do not run it on the NOVA Academy database.
-- Parents cannot read or change these tables. Only the server, using the
-- service role key, can. There is no policy for signed-in users on purpose.
--
-- After Damien has claimed the page, leave this table alone.
-- To hand the page to a different login later, run these two lines by hand
-- in the SQL editor, set a new NOVA_DEV_CLAIM_CODE on Vercel, then visit
-- /dev/claim again and enter that new code:
--   delete from public.sen_developer_claim_attempts;
--   delete from public.sen_developer_owner;

create table if not exists public.sen_developer_owner (
  id smallint primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  claimed_at timestamptz not null default now(),
  constraint sen_developer_owner_single check (id = 1)
);

create table if not exists public.sen_developer_claim_attempts (
  id bigint generated always as identity primary key,
  user_id uuid,
  ip_hash text not null,
  created_at timestamptz not null default now(),
  constraint sen_developer_claim_ip_len check (char_length(ip_hash) between 16 and 128)
);

create index if not exists sen_developer_claim_attempts_user_idx
  on public.sen_developer_claim_attempts (user_id, created_at);
create index if not exists sen_developer_claim_attempts_ip_idx
  on public.sen_developer_claim_attempts (ip_hash, created_at);

alter table public.sen_developer_owner enable row level security;
alter table public.sen_developer_claim_attempts enable row level security;

revoke all on table public.sen_developer_owner from public, anon, authenticated;
revoke all on table public.sen_developer_claim_attempts from public, anon, authenticated;
grant select, insert, update, delete on table public.sen_developer_owner to service_role;
grant select, insert, delete on table public.sen_developer_claim_attempts to service_role;
grant usage, select on sequence public.sen_developer_claim_attempts_id_seq to service_role;
