do $verify$
declare
  target record;
begin
  for target in select * from (values
    ('public.write_journey(jsonb,jsonb,jsonb,jsonb)','ed60bbae7040eead6ab74d19b7d2605f'),
    ('public.write_journey_category(jsonb,jsonb)','68ee9184a9abcb79b5c0ee63b691a7cd')
  ) as expected(signature,source_md5) loop
    if (select md5(prosrc) from pg_proc where oid=to_regprocedure(target.signature)) is distinct from target.source_md5
    then raise exception 'Source mismatch for %',target.signature; end if;
    if (select prosecdef and proconfig @> array['search_path=""']
        and has_function_privilege('authenticated',oid,'execute')
        and not has_function_privilege('anon',oid,'execute')
        and not has_function_privilege('service_role',oid,'execute')
        from pg_proc where oid=to_regprocedure(target.signature)) is not true
    then raise exception 'Unexpected Journey RPC ACL for %',target.signature; end if;
  end loop;
  if (select count(*) from pg_class where oid in ('public.background'::regclass,'public.journey_categories'::regclass,'public.journey_links'::regclass) and relrowsecurity) <> 3
    or has_table_privilege('authenticated','public.journey_links','insert,update,delete')
    or has_table_privilege('authenticated','public.journey_categories','insert,update,delete')
    or not exists(select from pg_constraint where conrelid='public.background'::regclass
      and confrelid='public.journey_categories'::regclass and confdeltype='r' and convalidated)
  then raise exception 'Journey policy, grants, or dependency mismatch'; end if;
end;
$verify$;