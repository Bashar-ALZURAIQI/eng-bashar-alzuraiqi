-- Run after 018 inside the migration transaction before recording the ledger entry.
do $verification$
declare
  f record;
begin
  for f in select * from (values
    ('public.website_text_spec(text,text)','e1246077a3273679b98f0d5c832a717a'),
    ('public.website_text_eligible(text,text,jsonb)','3f72131ddedc444e97f15fa4b029a585'),
    ('public.validate_website_copy()','71f064026470fcb47087af11f9ccbbd9')
  ) expected(signature,fingerprint) loop
    if (select md5(prosrc)=f.fingerprint and not prosecdef and provolatile in ('i','v')
        and proconfig @> array['search_path=""']
        from pg_proc where oid=to_regprocedure(f.signature)) is not true
    then raise exception 'Website text function source or security mismatch: %',f.signature; end if;
  end loop;

  if has_function_privilege('anon','public.website_text_spec(text,text)','execute') is not true
    or has_function_privilege('anon','public.website_text_eligible(text,text,jsonb)','execute') is not true
    or has_function_privilege('service_role','public.website_text_eligible(text,text,jsonb)','execute') is not true
    or has_function_privilege('service_role','public.website_text_spec(text,text)','execute') is not true
    or has_function_privilege('authenticated','public.website_text_eligible(text,text,jsonb)','execute') is not true
    or has_function_privilege('anon','public.validate_website_copy()','execute')
    or has_function_privilege('authenticated','public.validate_website_copy()','execute')
    or has_function_privilege('service_role','public.validate_website_copy()','execute')
  then raise exception 'Website text function ACL mismatch'; end if;

  if (select count(*) from public.page_content where page='contactCopy')<>13
    or (select count(*) from public.page_content)<>147
    or (select count(*) from public.page_content
        where page<>'contactCopy' and public.website_text_eligible(page,key,value))<>113
  then raise exception 'Unexpected website text seed rows'; end if;

  if (select relrowsecurity from pg_class where oid='public.page_content'::regclass) is not true
    or not exists(select from pg_trigger where tgname='page_content_website_copy'
      and tgrelid='public.page_content'::regclass and not tgisinternal and tgenabled='O')
    or not exists(select from pg_policies where schemaname='public' and tablename='page_content'
      and policyname='website_copy_public' and permissive='RESTRICTIVE' and cmd='SELECT'
      and roles=array['anon']::name[] and qual like '%website_text_eligible%')
    or not exists(select from pg_policies where schemaname='public' and tablename='page_content'
      and policyname='website_copy_member' and permissive='RESTRICTIVE' and cmd='SELECT'
      and roles=array['authenticated']::name[] and qual like '%owner_session%'
      and qual like '%website_text_eligible%')
  then raise exception 'Website text read or write guard mismatch'; end if;

  if public.website_text_eligible('nav','nav.unknown','{"en":"A","ar":"B","tr":"C"}')
    or public.website_text_eligible('nav','nav.home',null)
    or public.website_text_eligible('nav','nav.home','[]')
    or not public.website_text_eligible('nav','nav.home','{"en":"Home","ar":"B","tr":"C"}')
    or public.website_text_eligible('nav','nav.home','{"en":"Home","ar":"","tr":"C"}')
    or public.website_text_eligible('nav','nav.home','{"en":"<b>Home</b>","ar":"B","tr":"C"}')
    or public.website_text_eligible('nav','nav.home',jsonb_build_object('en','Ho'||chr(1)||'me','ar','B','tr','C'))
    or public.website_text_eligible('nav','nav.home',jsonb_build_object('en',repeat('a',601),'ar','B','tr','C'))
    or public.website_text_eligible('nav','nav.home','{"en":"Home {name}","ar":"B","tr":"C"}')
    or not public.website_text_eligible('hero','hero.open','{"en":"Open {name}","ar":"B","tr":"C"}')
    or not public.website_text_eligible('footer','footer.copyright','{"en":"(c) {year} {name}","ar":"B","tr":"C"}')
    or not public.website_text_eligible('about','about.story','{"en":"","ar":" ","tr":""}')
    or public.website_text_eligible('about','about.story','{"en":"Story","ar":"","tr":""}')
    or not public.website_text_eligible('about','about.story','{"en":"Story","ar":"B","tr":"C"}')
  then raise exception 'Website text eligibility behavior mismatch'; end if;
end;
$verification$;
