-- For the signed-in SANKH Site API only. Replace __TOKEN_SHA256__ at provisioning
-- time with the SHA-256 hex digest of a random 32-byte (hex text) Site secret.
-- The raw token belongs only in the Site environment.
create table public.sankh_site_backups (
  owner_id text primary key check (length(owner_id) between 1 and 256),
  saved_at timestamptz not null default now(),
  snapshot jsonb not null check (
    jsonb_typeof(snapshot)='object' and snapshot ? 'preferences'
    and jsonb_typeof(snapshot->'preferences')='object'
    and octet_length(snapshot::text) <= 1048576
  )
);
alter table public.sankh_site_backups enable row level security;
revoke all on table public.sankh_site_backups from public, anon, authenticated;
grant select, insert, update on table public.sankh_site_backups to anon;

-- A publishable key by itself cannot access any rows. PostgREST provides
-- request headers. The Site backend supplies both values from trusted bindings.
-- WITH CHECK inherits USING for ALL, including updates and insertions.
create policy site_access on public.sankh_site_backups for all to anon using (
  owner_id = (select nullif(current_setting('request.headers',true),'')::json->>'x-sankh-owner')
  and (select encode(sha256(convert_to(
    nullif(current_setting('request.headers',true),'')::json->>'x-sankh-token','UTF8'
  )), 'hex')) = '__TOKEN_SHA256__'
);
