do $verification$
declare
  f record;
begin
  for f in select * from (values
    ('public.contact_value_valid(text,text)','5268154c511672932220cf847fa1dad9',false),
    ('public.contact_presentation()','9295b534304f63e9a684b987c2be0c62',true),
    ('public.bump_contact_revision()','5a0041336d5a1b7f4e11980ea3115fc0',false)
  ) expected(signature,fingerprint,definer) loop
    if (select md5(prosrc)=f.fingerprint and prosecdef=f.definer and proconfig @> array['search_path=""']
        from pg_proc where oid=to_regprocedure(f.signature)) is not true
    then raise exception 'Contact function source or security mismatch: %',f.signature; end if;
  end loop;

  if has_column_privilege('anon','public.profile','email','select')
    or has_column_privilege('authenticated','public.profile','email','select')
    or has_table_privilege('anon','public.contact_channels','select')
    or has_table_privilege('anon','public.social_links','select')
    or not has_function_privilege('anon','public.contact_presentation()','execute')
    or not has_function_privilege('authenticated','public.contact_presentation()','execute')
    or exists(select from pg_policies where schemaname='public' and tablename='social_links'
      and cmd in ('SELECT','ALL') and policyname<>'member_read')
    or (select count(*) from pg_class where oid in ('public.contact_channels'::regclass,'public.social_links'::regclass)
      and relrowsecurity)<>2
  then raise exception 'Contact privacy boundary mismatch'; end if;

  if public.contact_value_valid('website','javascript:alert(1)')
    or public.contact_value_valid('website','data:text/html,example')
    or public.contact_value_valid('website','https://user@example.org')
    or public.contact_value_valid('website','https://example.org:99999')
    or public.contact_value_valid('website','https://-bad.example.org')
    or public.contact_value_valid('website','https://127.0.0.1')
    or public.contact_value_valid('website','https://example.org/storage/v1/object/sign/private')
    or public.contact_value_valid('email','email@example.org?subject=injected')
    or not public.contact_value_valid('email','example@example.org')
    or not public.contact_value_valid('phone','+15550101010')
  then raise exception 'Contact value validation mismatch'; end if;
end;
$verification$;