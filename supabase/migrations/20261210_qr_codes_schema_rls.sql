-- 1. Move this app's tables (qr_codes, qr_scans, admins) from public to a new `qr_codes`
--    schema. Only these three: the Supabase project is shared with another app, so any
--    other table in public is left alone.
-- 2. Lock it down with row-level security: each user reaches only their own QR codes
--    and scans, and the public (anon) key reaches nothing.
--
-- Before this, the anon key could read every row of qr_codes, qr_scans and admins.
-- The short-link route now uses the service key on the server, which bypasses RLS,
-- so nothing needs anonymous access any more.
--
-- How to apply (the app is down between steps 2 and 3, usually a few minutes):
--   1. Supabase Dashboard -> Project Settings -> Data API -> Exposed schemas: add `qr_codes`.
--   2. Merge and wait for the Cloudflare build to finish (the new code reads `qr_codes`).
--   3. Run this file in the SQL editor right away. It is one transaction: if anything
--      fails, nothing changes.
--
-- Safe to run more than once: tables already in `qr_codes` are skipped.

begin;

create schema if not exists qr_codes;

-- Refuse to move tables that database functions still reach as public.<table>:
-- those functions (for example a signup trigger) would break after the move.
do $$
declare
  offenders text;
begin
  select string_agg(distinct format('%I.%I()', n.nspname, p.proname), ', ')
    into offenders
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  join pg_tables t on t.schemaname = 'public'
                  and t.tablename in ('qr_codes', 'qr_scans', 'admins')
  where n.nspname not in ('pg_catalog', 'information_schema', 'auth', 'storage', 'realtime',
                          'extensions', 'graphql', 'graphql_public', 'pgbouncer', 'vault',
                          'supabase_functions', 'net', 'pgsodium', 'pgsodium_masks', 'cron')
    and p.prosrc ilike '%' || t.tablename || '%';
  if offenders is not null then
    raise exception 'These functions mention tables in public; update them before moving: %', offenders;
  end if;
end $$;

-- Move the tables (their indexes, constraints, policies and owned sequences move with them)
do $$
declare
  tbl record;
begin
  for tbl in
    select tablename from pg_tables
    where schemaname = 'public' and tablename in ('qr_codes', 'qr_scans', 'admins')
  loop
    raise notice 'Moving public.% to qr_codes', tbl.tablename;
    execute format('alter table public.%I set schema qr_codes', tbl.tablename);
  end loop;
end $$;

-- Who may use the schema. anon gets nothing; the service key (service_role) gets everything.
revoke all on schema qr_codes from public, anon;
grant usage on schema qr_codes to authenticated, service_role;

revoke all on all tables in schema qr_codes from public, anon, authenticated;
revoke all on all sequences in schema qr_codes from public, anon, authenticated;
grant all on all tables in schema qr_codes to service_role;
grant all on all sequences in schema qr_codes to service_role;

-- Signed-in users: what the dashboard needs; RLS below narrows it to their own rows
grant select, insert, update, delete on qr_codes.qr_codes to authenticated;
grant select on qr_codes.qr_scans to authenticated;
grant usage on all sequences in schema qr_codes to authenticated;

alter default privileges in schema qr_codes grant all on tables to service_role;
alter default privileges in schema qr_codes grant all on sequences to service_role;

-- Row-level security: start from a clean slate, then owner-only policies
do $$
declare
  pol record;
begin
  for pol in select tablename, policyname from pg_policies where schemaname = 'qr_codes' loop
    execute format('drop policy %I on qr_codes.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

do $$
declare
  tbl record;
begin
  -- Every table gets RLS; tables without policies are reachable only with the service key
  for tbl in select tablename from pg_tables where schemaname = 'qr_codes' loop
    execute format('alter table qr_codes.%I enable row level security', tbl.tablename);
  end loop;
end $$;

create policy "Owners read their QR codes" on qr_codes.qr_codes
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Owners create their QR codes" on qr_codes.qr_codes
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Owners update their QR codes" on qr_codes.qr_codes
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Owners delete their QR codes" on qr_codes.qr_codes
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- Scans are written only by the server (service key): no insert/update/delete policy
create policy "Owners read scans of their QR codes" on qr_codes.qr_scans
  for select to authenticated
  using (
    exists (
      select 1 from qr_codes.qr_codes c
      where c.id = qr_scans.qr_id and c.user_id = (select auth.uid())
    )
  );

-- admins: no policy, so only the service key (admin API routes) can read it

create index if not exists qr_codes_user_id_idx on qr_codes.qr_codes (user_id);

commit;

-- Make the Data API pick up the new schema and grants
notify pgrst, 'reload schema';
