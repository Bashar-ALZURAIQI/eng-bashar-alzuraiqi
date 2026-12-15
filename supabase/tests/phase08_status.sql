-- Read only. Run as project administrator after verifying the account and project.
-- Fingerprints are of the CLI-generated statement arrays, not application data.
with expected(version, name, digest) as (
  values
    ('20261215000600','content_access','7ad91c8cb1198c00021596087ff3eb4b'),
    ('20261215000700','storage_access','ad5434bf85fff0f662c55d1678804330')
), content as (
  select tablename
  from pg_policies
  where schemaname='public' and roles='{authenticated}'
    and policyname in ('member_read','owner_insert','owner_update','owner_delete')
    and concat(qual,with_check) like '%owner_session%'
  group by tablename having count(*)=4
), files as (
  select policyname from pg_policies
  where schemaname='storage' and tablename='objects' and cmd='ALL'
    and ((policyname='portfolio_locked' and roles='{anon}' and permissive='RESTRICTIVE')
      or (roles='{authenticated}' and qual like '%owner_session%' and with_check like '%owner_session%'
        and ((policyname='portfolio_boundary' and permissive='RESTRICTIVE')
          or (policyname='owner_files' and permissive='PERMISSIVE'))))
)
select e.version, e.name, m.version is not null as recorded,
  coalesce(m.name=e.name and md5(m.statements::text)=e.digest,false) as matches_cli,
  (select count(*) from content) as protected_tables,
  (select count(*) from files) as storage_policies
from expected e left join supabase_migrations.schema_migrations m using(version)
order by e.version;
