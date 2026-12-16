-- Preserve the original section and kind, including pre-existing activities.
create table public.background_categories (
  id text primary key check (id in ('education','experience','leadership','volunteering')
    or id ~ '^custom-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  label public.translation not null check (btrim(label->>'en')<>'' and btrim(label->>'ar')<>'' and btrim(label->>'tr')<>''),
  position integer not null check (position>=0),
  visible boolean not null default false
);
create unique index background_label_en on public.background_categories(lower(btrim(label->>'en')));
create unique index background_label_ar on public.background_categories(lower(btrim(label->>'ar')));
create unique index background_label_tr on public.background_categories(lower(btrim(label->>'tr')));
insert into public.background_categories values
 ('education','{"en":"Education","ar":"التعليم","tr":"Eğitim"}',0,true),
 ('experience','{"en":"Professional experience","ar":"الخبرة المهنية","tr":"Mesleki deneyim"}',1,true),
 ('leadership','{"en":"Leadership","ar":"القيادة","tr":"Liderlik"}',2,true),
 ('volunteering','{"en":"Volunteering","ar":"التطوع","tr":"Gönüllülük"}',3,true);

alter table public.background_categories enable row level security;
revoke all on public.background_categories from public, anon, authenticated;
grant select on public.background_categories to anon, authenticated;
grant insert, update(label,position,visible), delete on public.background_categories to authenticated;
create policy read_visible on public.background_categories for select to anon using (visible);
create policy member_read on public.background_categories for select to authenticated
 using (visible or (select public.owner_session())='owner');
create policy owner_insert on public.background_categories for insert to authenticated
 with check (id like 'custom-%' and (select public.owner_session())='owner');
create policy owner_update on public.background_categories for update to authenticated
 using ((select public.owner_session())='owner') with check ((select public.owner_session())='owner');
create policy owner_delete on public.background_categories for delete to authenticated
 using (id like 'custom-%' and (select public.owner_session())='owner');

alter table public.background drop constraint background_section_check,
 add column category_id text generated always as (case
   when section='journey' then null
   when section='experience' and kind='activity' then 'leadership'
   else section end) stored references public.background_categories(id) on delete restrict;
create index background_category_idx on public.background(category_id);

-- Custom text groups must be either entirely blank or translated in full.
create function public.background_text_complete(value jsonb, required boolean)
returns boolean language sql immutable security invoker set search_path='' as $$
 select (not required and coalesce(btrim(value->>'en'),'')='' and coalesce(btrim(value->>'ar'),'')=''
   and coalesce(btrim(value->>'tr'),'')='') or
   (coalesce(btrim(value->>'en'),'')<>'' and coalesce(btrim(value->>'ar'),'')<>'' and coalesce(btrim(value->>'tr'),'')<>'')
$$;
revoke all on function public.background_text_complete(jsonb,boolean) from public,anon;
grant execute on function public.background_text_complete(jsonb,boolean) to authenticated,service_role;
alter table public.background add constraint translated_custom_background check (
 section not like 'custom-%' or (
 public.background_text_complete(title,true) and public.background_text_complete(place,true)
 and public.background_text_complete(description,false) and public.background_text_complete(location,false)
 and public.background_text_complete(responsibilities,false) and public.background_text_complete(contributions,false)
 and public.background_text_complete(level,false) and public.background_text_complete(specialization,false)));

alter policy read_visible on public.background using (visible and
 (section='journey' or exists(select 1 from public.background_categories c where c.id=category_id and c.visible)));
alter policy member_read on public.background using ((select public.owner_session())='owner' or
 (visible and (section='journey' or exists(select 1 from public.background_categories c where c.id=category_id and c.visible))));

create or replace function public.write_background(prior jsonb, draft jsonb)
returns text language plpgsql security invoker set search_path=''
as $$
declare
  key_id text := coalesce(prior->>'id', draft->>'id');
  bucket text := coalesce(prior->>'section', draft->>'section');
  current_row public.background;
  proposed public.background;
begin
  if public.owner_session() is distinct from 'owner' then raise insufficient_privilege; end if;
  if bucket is null or not exists (select 1 from public.background_categories where id=bucket)
    or key_id is null then raise invalid_parameter_value; end if;
  if prior is not null then
    select * into current_row from public.background where section=bucket and id=key_id for update;
    if not found or to_jsonb(current_row) is distinct from prior then
      raise exception 'stale background record' using errcode='40001';
    end if;
  end if;
  if draft is null then
    if prior is null then raise invalid_parameter_value; end if;
    delete from public.background where section=bucket and id=key_id;
    if not found then raise insufficient_privilege; end if;
    return key_id;
  end if;
  proposed:=jsonb_populate_record(null::public.background,draft);
  if proposed.id is distinct from key_id or proposed.section is distinct from bucket
    or exists(select 1 from unnest(array['en','ar','tr']) lang
      where coalesce(btrim(proposed.title->>lang),'')='' or coalesce(btrim(proposed.place->>lang),'')='')
    or (proposed.website is not null and proposed.website !~ '^https://[^/@[:space:]]+([/?#]|$)')
    or proposed.image::text ~* 'portfolio-private|/object/(sign|authenticated)/'
    then raise invalid_parameter_value; end if;
  if prior is null then insert into public.background (position,visible,section,id,period,title,place,description,kind,image,start_period,end_period,ongoing,expected_end,"isDemo",location,specialization,level,responsibilities,contributions,website,academic_result,experience_type)
    values (proposed.position, proposed.visible, proposed.section, proposed.id, proposed.period, proposed.title, proposed.place, proposed.description, proposed.kind, proposed.image, proposed.start_period, proposed.end_period, proposed.ongoing, proposed.expected_end, proposed."isDemo", proposed.location, proposed.specialization, proposed.level, proposed.responsibilities, proposed.contributions, proposed.website, proposed.academic_result, proposed.experience_type);
  else
    update public.background set position=proposed.position,visible=proposed.visible,period=proposed.period,
      title=proposed.title,place=proposed.place,description=proposed.description,kind=proposed.kind,image=proposed.image,
      start_period=proposed.start_period,end_period=proposed.end_period,ongoing=proposed.ongoing,
      expected_end=proposed.expected_end,"isDemo"=proposed."isDemo",location=proposed.location,
      specialization=proposed.specialization,level=proposed.level,responsibilities=proposed.responsibilities,
      contributions=proposed.contributions,website=proposed.website,academic_result=proposed.academic_result,
      experience_type=proposed.experience_type
      where section=bucket and id=key_id;
    if not found then raise insufficient_privilege; end if;
  end if;
  return key_id;
end;
$$;

revoke all on function public.write_background(jsonb,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.write_background(jsonb,jsonb) to authenticated;
