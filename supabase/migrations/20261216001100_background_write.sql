alter table public.background
  drop constraint background_section_check,
  add constraint background_section_check check (section in ('education','experience','leadership','volunteering','journey')),
  add column start_period text check (start_period ~ '^[1-9][0-9]{3}(-(0[1-9]|1[0-2]))?$'),
  add column end_period text check (end_period ~ '^[1-9][0-9]{3}(-(0[1-9]|1[0-2]))?$'),
  add column ongoing boolean not null default false,
  add column expected_end boolean not null default false,
  add column "isDemo" boolean not null default false,
  add column location public.translation,
  add column specialization public.translation,
  add column level public.translation,
  add column responsibilities public.translation,
  add column contributions public.translation,
  add column website public.web_link,
  add column academic_result numeric check (academic_result between 0 and 100),
  add column experience_type text check (experience_type in ('employment','internship','training','research','other')),
  add constraint background_period_order check (
    left(start_period, least(length(start_period), length(end_period))) <=
    left(end_period, least(length(start_period), length(end_period)))
  ),
  add constraint background_expected_end check (
    (not expected_end or (section='education' and ongoing and end_period is not null))
    and (not ongoing or end_period is null or expected_end)
  );

create function public.write_background(prior jsonb, draft jsonb)
returns text language plpgsql security invoker set search_path=''
as $$
declare
  key_id text := coalesce(prior->>'id', draft->>'id');
  bucket text := coalesce(prior->>'section', draft->>'section');
  current_row public.background;
  proposed public.background;
begin
  if public.owner_session() is distinct from 'owner' then raise insufficient_privilege; end if;
  if bucket is null or bucket not in ('education','experience','leadership','volunteering')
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
  if prior is null then insert into public.background select proposed.*;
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
