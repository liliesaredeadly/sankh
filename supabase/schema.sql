-- Run once in the intended Supabase project. One replaceable backup per account.
begin;

create table public.sankh_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  saved_at timestamptz not null default now(),
  snapshot jsonb not null check (
    jsonb_typeof(snapshot) = 'object'
    and snapshot ? 'preferences'
    and jsonb_typeof(snapshot -> 'preferences') = 'object'
    and octet_length(snapshot::text) <= 1048576
  )
);

alter table public.sankh_backups enable row level security;
revoke all on table public.sankh_backups from public, anon, authenticated;
grant select, insert, update on table public.sankh_backups to authenticated;

create policy read_own_backup on public.sankh_backups
  for select to authenticated using ((select auth.uid()) = user_id);

create policy create_own_backup on public.sankh_backups
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy update_own_backup on public.sankh_backups
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;
