-- Preserve legacy keys and values. NULL metadata denotes a pre-existing record.
alter table public.skill_groups add column description public.translation;
alter table public.skills
  add column name public.translation,
  add column description public.translation,
  add column proficiency public.translation,
  add column logo text,
  add column website text,
  add column demo boolean not null default false,
  drop constraint skills_group_id_fkey,
  add constraint skills_group_id_fkey foreign key (group_id)
    references public.skill_groups(id) on delete restrict,
  add constraint skill_copy_complete check (
    (name is null or public.background_text_complete(name,true))
    and public.background_text_complete(description,false)
    and public.background_text_complete(proficiency,false)),
  add constraint skill_urls check (
    (website is null or website ~ '^https://[^/@[:space:]]+([/?#]|$)')
    and (logo is null or (logo ~ '^https://[^/@[:space:]]+([/?#]|$)'
      and logo !~* 'portfolio-private|/object/(sign|authenticated)/')));
alter table public.skill_groups add constraint skill_group_description_complete
  check (public.background_text_complete(description,false));
alter table public.spoken_languages
  add column name public.translation,
  add column native_name text,
  add column proficiency text check (proficiency in ('native','A1','A2','B1','B2','C1','C2')),
  add column exam text,
  add column credential_id text references public.achievements(id) on delete set null,
  add column score numeric,
  add column score_scale numeric,
  add column exam_date date,
  add column notes public.translation,
  add column demo boolean not null default false,
  add constraint language_copy_complete check (
    (name is null or public.background_text_complete(name,true))
    and public.background_text_complete(notes,false)),
  add constraint language_score_valid check (
    (score is null and score_scale is null)
    or (score is not null and score_scale is not null
       and score_scale > 0 and score >= 0 and score <= score_scale));

-- Notes and exam metadata are owner-only. Public data uses the invoker view below.
create view public.language_presentation with (security_invoker=true) as
  select label, name, level, native_name, proficiency, demo, position, visible
  from public.spoken_languages;
revoke select on public.spoken_languages from anon, authenticated;
grant select (label,name,level,native_name,proficiency,demo,position,visible)
  on public.spoken_languages to anon, authenticated;
grant select on public.language_presentation to anon, authenticated;

create function public.owner_languages() returns setof public.spoken_languages
language plpgsql security definer set search_path='' as $$
begin
  if public.owner_session() is distinct from 'owner' then raise insufficient_privilege; end if;
  return query select * from public.spoken_languages order by position,label;
end;
$$;
revoke all on function public.owner_languages() from public,anon,authenticated,service_role;
grant execute on function public.owner_languages() to authenticated;

-- Only the three fixed relations and catalog-derived identifiers may reach dynamic SQL.
create function public.write_capability(relation_name text, prior jsonb, draft jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  relation regclass;
  keys text[];
  stable_key text;
  current_row jsonb;
  predicate text;
  columns text;
  fields text;
  changed integer;
begin
  if public.owner_session() is distinct from 'owner' then raise insufficient_privilege; end if;
  case relation_name
    when 'skills' then relation := 'public.skills'; keys := array['group_id','skill']; stable_key := 'skill';
    when 'skill_groups' then relation := 'public.skill_groups'; keys := array['id']; stable_key := 'id';
    when 'spoken_languages' then relation := 'public.spoken_languages'; keys := array['label']; stable_key := 'label';
    else raise invalid_parameter_value;
  end case;
  if (prior is null and draft is null)
    or (prior is not null and draft is not null and prior->>stable_key is distinct from draft->>stable_key)
  then raise invalid_parameter_value; end if;
  if relation_name = 'spoken_languages' and draft->>'credential_id' is not null
    and not exists(select from public.achievements where id=draft->>'credential_id' and not gallery)
  then raise invalid_parameter_value; end if;
  if draft is not null and (
      (relation_name in ('skills','spoken_languages') and not public.background_text_complete(draft->'name',true)) or
      (relation_name = 'skill_groups' and not public.background_text_complete(draft->'label',true))
  ) then raise invalid_parameter_value; end if;
  if prior is not null then
    select string_agg(format('r.%I = ($1->>%L)', field,field),' and ') into predicate
      from unnest(keys) field;
    execute format('select to_jsonb(r) from %s r where %s for update',relation,predicate)
      into current_row using prior;
    if current_row is null or current_row is distinct from prior then
      raise exception 'stale capability record' using errcode='40001';
    end if;
  end if;
  if draft is null then
    execute format('delete from %s r where %s',relation,predicate) using prior;
  elsif prior is null then
    execute format('insert into %s select * from jsonb_populate_record(null::%s,$1)',relation,relation) using draft;
  else
    select string_agg(quote_ident(attname),',' order by attnum),
           string_agg(format('d.%I',attname),',' order by attnum)
      into columns,fields from pg_attribute where attrelid=relation and attnum>0 and not attisdropped;
    execute format('update %s r set (%s) = (select %s from jsonb_populate_record(null::%s,$2) d) where %s',
      relation,columns,fields,relation,predicate) using prior,draft;
  end if;
  get diagnostics changed = row_count;
  return changed = 1;
end;
$$;
revoke all on function public.write_capability(text,jsonb,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.write_capability(text,jsonb,jsonb) to authenticated;
revoke insert,update,delete on public.skills,public.skill_groups,public.spoken_languages from authenticated;