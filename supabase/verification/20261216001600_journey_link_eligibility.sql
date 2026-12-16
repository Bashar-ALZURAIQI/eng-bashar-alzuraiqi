-- Run after 015 and 016, before recording ledger entries or committing.
do $verification$
declare
  helper oid:=to_regprocedure('public.journey_text_eligible(jsonb,boolean)');
begin
  if (select md5(prosrc) from pg_proc where oid=helper) is distinct from 'de48bb2c73dd767a1d053ff437ad1a22'
  then raise exception 'Journey eligibility helper source mismatch'; end if;
  if (select not prosecdef and provolatile='i' and proconfig @> array['search_path=""']
      and has_function_privilege('anon',oid,'execute')
      and has_function_privilege('authenticated',oid,'execute')
      from pg_proc where oid=helper) is not true
  then raise exception 'Journey eligibility helper security or ACL mismatch'; end if;
  if (select md5(qual) from pg_policies where schemaname='public' and tablename='journey_links'
      and policyname='journey_links_public') is distinct from '231eb8a755e132c536e6fa080c614d31'
  then raise exception 'Journey public eligibility policy mismatch'; end if;
  if (select array_agg(policyname::text order by policyname) from pg_policies
      where schemaname='public' and tablename='journey_links' and cmd in ('SELECT','ALL'))
       is distinct from array['journey_links_owner','journey_links_public']
  then raise exception 'Unexpected additional Journey read policy'; end if;
  if not exists(select from pg_policies where schemaname='public' and tablename='journey_links'
      and policyname='journey_links_owner' and roles=array['authenticated']::name[]
      and cmd='SELECT' and qual LIKE '%owner_session()%')
  then raise exception 'Journey owner policy mismatch'; end if;
  if public.journey_text_eligible('{"en":"Full","ar":"كامل","tr":" "}',false)
     or public.journey_text_eligible('{"en":" ","ar":"كامل","tr":"Tam"}',true)
     or not public.journey_text_eligible('{"en":"","ar":" ","tr":""}',false)
  then raise exception 'Journey translation behavior mismatch'; end if;
end;
$verification$;