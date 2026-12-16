-- Run on an LF installation of 20261216001300 before recording the migration.
do $verification$
declare
  item record;
  actual text;
begin
  for item in select * from (values
    ('public.owner_languages()', '4d97d2688199e52f1365b4c9699fd1be'),
    ('public.write_capability(text,jsonb,jsonb)', 'cdea14a262abf0d78faf519263047052')
  ) as expected(signature, fingerprint)
  loop
    select md5(prosrc) into actual from pg_proc where oid=to_regprocedure(item.signature);
    if actual is distinct from item.fingerprint then
      raise exception 'Source mismatch for %: expected %, got %',
        item.signature, item.fingerprint, coalesce(actual,'missing');
    end if;
    if (select prosecdef and proconfig @> array['search_path=""']
        and has_function_privilege('authenticated',oid,'execute')
        and not has_function_privilege('anon',oid,'execute')
        and not has_function_privilege('service_role',oid,'execute')
        from pg_proc where oid=to_regprocedure(item.signature)) is not true then
      raise exception 'Security mode or grants mismatch for %',item.signature;
    end if;
  end loop;
  if (select count(*) from pg_class where oid in (
        'public.skills'::regclass,'public.skill_groups'::regclass,'public.spoken_languages'::regclass
      ) and relrowsecurity) <> 3
      or has_column_privilege('anon','public.spoken_languages','notes','select')
      or has_column_privilege('authenticated','public.spoken_languages','exam','select')
      or not exists(select from pg_class where oid='public.language_presentation'::regclass
        and reloptions @> array['security_invoker=true'])
      or not exists(select from pg_constraint where conrelid='public.skills'::regclass
        and confrelid='public.skill_groups'::regclass and confdeltype='r' and convalidated)
  then raise exception 'Capability privacy or dependency constraint mismatch'; end if;
end;
$verification$;