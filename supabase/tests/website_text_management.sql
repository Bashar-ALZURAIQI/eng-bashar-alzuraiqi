-- Local-only rollback suite for Phase 10 website text eligibility and guards.
begin;
do $eligibility$
declare
  spec record;
  value jsonb;
begin
  if (select count(*) from public.website_text_spec('nav','nav.home'))<>1
    or exists(select from public.website_text_spec('nav','nav.unknown'))
  then raise exception 'unknown key spec mismatch'; end if;

  for spec in select * from (values
    ('about','about.all',true,array[]::text[]),
    ('about','about.story',false,array[]::text[]),
    ('achievementCopy','heading',true,array[]::text[]),
    ('achievementCopy','intro',false,array[]::text[]),
    ('footer','footer.copyright',true,array['{year}','{name}']),
    ('hero','hero.open',true,array['{name}']),
    ('nav','nav.home',true,array[]::text[]),
    ('projects','projects.subtitle',false,array[]::text[])
  ) as spec(page,key,required,tokens)
  loop
    value:=jsonb_build_object('en','Sample '||array_to_string(spec.tokens,' '),'ar','B','tr','C');
    if public.website_text_eligible(spec.page,spec.key,value) is not true
      or public.website_text_eligible(spec.page,spec.key,'{"en":"","ar":" ","tr":""}')
         is distinct from (not spec.required)
    then raise exception 'registered key behavior mismatch: %/%',spec.page,spec.key; end if;
  end loop;

  if public.website_text_eligible('nav','nav.unknown','{"en":"A","ar":"B","tr":"C"}')
    or public.website_text_eligible('nav','nav.home',null)
    or public.website_text_eligible('nav','nav.home','"text"')
    or public.website_text_eligible('nav','nav.home','{"en":"Home","ar":"B"}')
    or public.website_text_eligible('nav','nav.home','{"en":1,"ar":"B","tr":"C"}')
    or public.website_text_eligible('nav','nav.home',jsonb_build_object('en','Home <','ar','B','tr','C'))
    or public.website_text_eligible('nav','nav.home',jsonb_build_object('en','A'||chr(12)||'B','ar','B','tr','C'))
    or public.website_text_eligible('nav','nav.home',jsonb_build_object('en','A'||chr(127)||'B','ar','B','tr','C'))
    or public.website_text_eligible('nav','nav.home',jsonb_build_object('en',repeat('a',601),'ar','B','tr','C'))
    or public.website_text_eligible('nav','nav.home','{"en":"A {year}","ar":"B","tr":"C"}')
    or public.website_text_eligible('hero','hero.open','{"en":"A {year}","ar":"B","tr":"C"}')
    or public.website_text_eligible('scripts','x','{"en":"A","ar":"B","tr":"C"}')
    or public.website_text_eligible('achievements','achievements.title','{"en":"A","ar":"B","tr":"C"}')
    or public.website_text_eligible('nav','nav.home','{"en":"{name}{name}","ar":"B","tr":"C"}')
  then raise exception 'unsafe website text accepted'; end if;

  if public.website_text_eligible('nav','nav.home',jsonb_build_object('en',E'Line 1\nLine 2','ar','B','tr','C')) is not true
    or public.website_text_eligible('nav','nav.home',jsonb_build_object('en',repeat('a',600),'ar','B','tr','C')) is not true
    or public.website_text_eligible('about','about.focus','{"en":"","ar":"","tr":""}') is not true
  then raise exception 'valid website text rejected'; end if;
end;
$eligibility$;

do $trigger_tests$
declare
  failed boolean;
begin
  failed:=false;
  begin
    insert into public.page_content(page,key,value,position,visible)
    values ('about','about.categories','{"en":"Categories","ar":"","tr":"K"}',100,true);
  exception when check_violation then failed:=true; end;
  if not failed then raise exception 'incomplete website text insert accepted'; end if;

  failed:=false;
  begin
    insert into public.page_content(page,key,value,position,visible)
    values ('about','about.categories','{"en":"<b>x</b>","ar":"A","tr":"K"}',100,true);
  exception when check_violation then failed:=true; end;
  if not failed then raise exception 'unsafe website text insert accepted'; end if;

  failed:=false;
  begin
    update public.page_content set value='{"en":"A","ar":"","tr":"C"}'
      where page='nav' and key='nav.home';
  exception when check_violation then failed:=true; end;
  if not failed then raise exception 'incomplete website text update accepted'; end if;

  insert into public.page_content(page,key,value,position,visible)
  values ('about','about.categories','{"en":"Categories","ar":"A","tr":"K"}',100,true);

  -- Optional copy may be cleared in all three languages.
  update public.page_content set value='{"en":"","ar":" ","tr":""}'
    where page='about' and key='about.story';
  -- A new key in the managed allowlist cannot store a disallowed placeholder.
  failed:=false;
  begin
    insert into public.page_content(page,key,value,position,visible)
    values ('footer','footer.copyright','{"en":"(c) {year} {name} {other}","ar":"A","tr":"K"}',100,true);
  exception when check_violation then failed:=true; end;
  if not failed then raise exception 'placeholder violation accepted'; end if;

  -- Arbitrary keys are rejected on insert, while known legacy rows stay writable.
  failed:=false;
  begin
    insert into public.page_content(page,key,value,position,visible)
    values ('custom','custom.unknown','{"en":"A","ar":"B","tr":"C"}',100,true);
  exception when check_violation then failed:=true; end;
  if not failed then raise exception 'arbitrary website key accepted'; end if;

  update public.page_content set position=position where page='skills' and key='skills.legend';
  delete from public.page_content where page='skills' and key='skills.legend';
  insert into public.page_content(page,key,value,position,visible)
  values ('skills','skills.legend','{"en":"A","ar":"B","tr":"C"}',100,true);
end;
$trigger_tests$;

insert into public.page_content(page,key,value,position,visible)
values ('about','about.native','{"en":"Native","ar":"A","tr":"K"}',100,false);
alter table public.page_content disable trigger page_content_website_copy;
insert into public.page_content(page,key,value,position,visible)
values ('footer','footer.copyright','{"en":"<script>x</script>","ar":"A","tr":"K"}',100,true);
alter table public.page_content enable trigger page_content_website_copy;

set local role anon;
do $anon_guards$
begin
  if not exists(select from public.page_content where page='about' and key='about.categories')
    or exists(select from public.page_content where page='about' and key='about.native')
    or exists(select from public.page_content where page='footer' and key='footer.copyright')
    or exists(select from public.page_content where page='skills' and key='skills.legend')
    or not exists(select from public.page_content where page='contactCopy')
  then raise exception 'anonymous website text projection mismatch'; end if;
end;
$anon_guards$;
reset role;

set local role authenticated;
do $member_guards$
begin
  if not exists(select from public.page_content where page='about' and key='about.categories')
    or exists(select from public.page_content where page='about' and key='about.native')
    or exists(select from public.page_content where page='footer' and key='footer.copyright')
    or exists(select from public.page_content where page='skills' and key='skills.legend')
    or not exists(select from public.page_content where page='contactCopy')
  then raise exception 'member website text projection mismatch'; end if;
end;
$member_guards$;
reset role;
rollback;
