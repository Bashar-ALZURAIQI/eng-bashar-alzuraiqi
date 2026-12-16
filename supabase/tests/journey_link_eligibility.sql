-- Local-only rollback suite. Fixtures never survive this transaction.
begin;
create temporary table journey_eligibility_cases (
  family text, scenario text, milestone text, expected boolean, original boolean
);
do $fixtures$
declare
  family text;
  scenario text;
  key text;
  milestone text;
  stem text := 'qa0981-'||gen_random_uuid()::text;
  full_copy jsonb := '{"en":"Sample","ar":"نموذج","tr":"Örnek"}';
  empty_copy jsonb := '{"en":"","ar":" ","tr":""}';
  title_copy jsonb;
  detail_copy jsonb;
  summary_copy jsonb;
  context_copy jsonb;
  optional_copy jsonb;
  visible_category text := stem||'-visible';
  excluded_journey_category text := stem||'-journey';
  hidden_background_category text := 'custom-'||gen_random_uuid()::text;
  target_category text;
  listed boolean;
  sample boolean;
  eligible boolean;
begin
  insert into public.project_categories(id,label,visible) values (stem,full_copy,false),(visible_category,full_copy,true);
  insert into public.achievement_categories(id,slug,label,visible)
  values (stem,stem,full_copy,false),(visible_category,visible_category,full_copy,true);
  insert into public.background_categories(id,label,position,visible) values (hidden_background_category,full_copy,100,false);
  insert into public.journey_categories(id,label,visible) values (excluded_journey_category,full_copy,false);

  foreach family in array array['project','achievement','gallery','background'] loop
    foreach scenario in array array[
      'eligible','hidden','deleted','demo','incomplete-title','incomplete-copy',
      'missing-en-copy','missing-ar-copy','missing-tr-copy','required-title-empty','required-title-spaces',
      'all-description-empty','partly-described','fully-described',
      'empty-optional-copy','partial-optional-copy','full-optional-copy',
      'draft','hidden-category','hidden-parent','demo-parent','incomplete-parent','hidden-parent-category','late-hide'
    ]||case family
      when 'project' then array['incomplete-summary','empty-summary']
      when 'achievement' then array['incomplete-issuer','empty-issuer']
      when 'background' then array['incomplete-context','empty-context']
      else array['empty-optional-issuer','partial-optional-issuer','full-optional-issuer'] end
    loop
      key:=stem||'-'||family||'-'||scenario;
      milestone:=key||'-m';
      title_copy:=case scenario
        when 'incomplete-title' then full_copy||'{"tr":""}'
        when 'required-title-empty' then empty_copy
        when 'required-title-spaces' then full_copy||jsonb_build_object('ar',U&'\00A0\2003'||chr(9))
        else full_copy end;
      detail_copy:=case scenario
        when 'incomplete-copy' then full_copy||'{"tr":""}'
        when 'missing-en-copy' then full_copy||'{"en":""}'
        when 'missing-ar-copy' then full_copy||'{"ar":""}'
        when 'missing-tr-copy' then full_copy||'{"tr":""}'
        when 'all-description-empty' then empty_copy
        when 'partly-described' then full_copy||'{"ar":""}'
        else full_copy end;
      summary_copy:=case scenario
        when 'incomplete-summary' then full_copy||'{"en":""}'
        when 'empty-summary' then empty_copy
        else full_copy end;
      context_copy:=case
        when scenario in ('incomplete-issuer','incomplete-context','partial-optional-issuer') then full_copy||'{"ar":""}'
        when scenario in ('empty-issuer','empty-context','empty-optional-issuer') then empty_copy
        else full_copy end;
      optional_copy:=case scenario
        when 'empty-optional-copy' then empty_copy
        when 'partial-optional-copy' then full_copy||'{"tr":""}'
        when 'full-optional-copy' then full_copy
        else null end;
      listed:=scenario not in ('hidden','draft');
      sample:=scenario='demo';
      eligible:=scenario in ('eligible','fully-described','empty-optional-copy','full-optional-copy','empty-optional-issuer','full-optional-issuer')
        or (scenario='all-description-empty' and family in ('gallery','background'));

      if family='project' then
        target_category:=case when scenario='hidden-category' then stem else visible_category end;
        insert into public.projects(id,slug,category,title,summary,description,problem,year,image,visible,"isDemo")
        values (key,key,target_category,title_copy,summary_copy,detail_copy,optional_copy,'2030','https://example.org/synthetic.png',listed,sample);
      elsif family='background' then
        target_category:=case when scenario='hidden-category' then hidden_background_category else 'education' end;
        insert into public.background(id,section,kind,title,place,description,location,period,visible,"isDemo")
        values (key,target_category,'education',title_copy,context_copy,detail_copy,optional_copy,'2030',listed,sample);
      else
        target_category:=case when scenario='hidden-category' then stem else visible_category end;
        insert into public.achievements(id,kind,gallery,title,description,issuer,"issueDate",year,image,visible,"isDemo")
        values (key,target_category,family='gallery',title_copy,detail_copy,context_copy,optional_copy,'2030','https://example.org/synthetic.png',listed,sample);
      end if;

      insert into public.background(id,section,kind,title,place,description,period,visible,"isDemo",journey_category)
      values (milestone,'journey','activity',full_copy,full_copy,
        case when scenario='incomplete-parent' then full_copy||'{"en":""}' else full_copy end,
        '2030',scenario<>'hidden-parent',scenario='demo-parent',
        case when scenario='hidden-parent-category' then excluded_journey_category end);
      insert into public.journey_links(milestone,target,target_id,target_section)
      values (milestone,case when family='gallery' then 'achievement' else family end,key,case when family='background' then target_category else '' end);
      if scenario='deleted' then
        if family='project' then delete from public.projects where id=key;
        elsif family='background' then delete from public.background where id=key and section=target_category;
        else delete from public.achievements where id=key; end if;
      elsif scenario='late-hide' then
        if family='project' then update public.projects set visible=false where id=key;
        elsif family='background' then update public.background set visible=false where id=key and section=target_category;
        else update public.achievements set visible=false where id=key; end if;
      end if;
      insert into journey_eligibility_cases values (
        family,scenario,milestone,eligible,scenario in ('eligible','hidden','deleted','demo','incomplete-title','incomplete-copy')
      );
    end loop;
  end loop;
end;
$fixtures$;
grant select on journey_eligibility_cases to anon,authenticated;

create function pg_temp.assert_journey_eligibility() returns void language plpgsql security invoker as $$
declare
  failures text;
begin
  select string_agg(family||':'||scenario,', ' order by family,scenario) into failures
  from journey_eligibility_cases c
  where c.expected is distinct from exists(select from public.journey_links l where l.milestone=c.milestone);
  if failures is not null then raise exception '% public eligibility mismatch: %',current_user,failures; end if;

  if public.journey_text_eligible(null,true) or public.journey_text_eligible('null',true)
    or public.journey_text_eligible('{"ar":"ع","tr":"T"}',true)
    or public.journey_text_eligible('{"en":"E","tr":"T"}',true)
    or public.journey_text_eligible('{"en":"E","ar":"ع"}',true)
    or not public.journey_text_eligible(null,false)
    or not public.journey_text_eligible('{"en":"","ar":"  ","tr":""}',false)
  then raise exception '% null, missing key, or empty optional translation mismatch',current_user; end if;

  raise notice '% original %/%; expanded %/%',current_user,
    (select count(*) from journey_eligibility_cases where original),24,
    (select count(*) from journey_eligibility_cases),105;
end;
$$;
set local role anon;
select pg_temp.assert_journey_eligibility();
reset role;
set local role authenticated;
select pg_temp.assert_journey_eligibility();
reset role;
rollback;