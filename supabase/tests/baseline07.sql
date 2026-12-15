set search_path = public, pg_catalog;
with objects as (
  select oid,relname,relrowsecurity from pg_class
  where relnamespace in ('public'::regnamespace,'portfolio_private'::regnamespace) and relkind='r'
), facts as (
  select 'columns' part, concat_ws('|',relname,relrowsecurity,attname,format_type(atttypid,atttypmod),attnotnull,pg_get_expr(adbin,adrelid)) item
  from objects o join pg_attribute a on a.attrelid=o.oid left join pg_attrdef d on d.adrelid=o.oid and d.adnum=a.attnum
  where attnum>0 and not attisdropped
  union all select 'constraints',concat_ws('|',relname,pg_get_constraintdef(c.oid))
  from pg_constraint c left join objects o on o.oid=c.conrelid
  where (o.oid is not null or contypid in ('translation'::regtype,'web_link'::regtype,'content_key'::regtype)) and contype<>'n'
  union all select 'indexes',indexdef from pg_indexes where schemaname in ('public','portfolio_private')
  union all select 'policies',concat_ws('|',tablename,policyname,permissive,roles,cmd,qual,with_check) from pg_policies
  where schemaname in ('public','portfolio_private') or (schemaname='storage' and tablename='objects')
  union all select 'grants',concat_ws('|',relname,r,p,has_table_privilege(r,oid,p))
  from objects cross join unnest(array['anon','authenticated']) r cross join unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) p
  union all select 'buckets',concat_ws('|',id,name,public,file_size_limit,allowed_mime_types) from storage.buckets
)
select part,count(*) as n,md5(string_agg(item,chr(10) order by item collate "C")) as digest from facts group by part order by part;
