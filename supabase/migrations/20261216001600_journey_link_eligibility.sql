-- Match the editor's complete-or-empty translation rule using EN, AR and TR.
-- This helper evaluates only supplied JSON. It does not read tables or bypass RLS.
create function public.journey_text_eligible(copy jsonb, required boolean)
returns boolean
language sql immutable security invoker set search_path=''
as $$
  select case
    when copy is null or copy = 'null'::jsonb then not required
    when jsonb_typeof(copy) <> 'object' then false
    else (
      select count(*) filter (where filled) = 3
        or (not required and count(*) filter (where filled) = 0)
      from unnest(array['en','ar','tr']) as language(code)
      cross join lateral (
        select coalesce(jsonb_typeof(copy->code) = 'string'
          and btrim(copy->>code, E' \t\n\r\f\v' || U&'\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF') <> '', false)
          as filled
      ) as translation
    )
  end
$$;
revoke all on function public.journey_text_eligible(jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function public.journey_text_eligible(jsonb,boolean) to anon,authenticated;

-- The separate owner policy continues to authorize only valid AAL2 owner sessions.
alter policy journey_links_public on public.journey_links using (
 exists(select from public.background m where m.section='journey' and m.id=milestone and m.visible and not m."isDemo"
   and public.journey_text_eligible(m.title,true)
   and public.journey_text_eligible(m.place,false)
   and public.journey_text_eligible(m.description,false)
   and public.journey_text_eligible(m.location,false)
   and public.journey_text_eligible(m.journey_detail,false)
   and (m.journey_category is null or exists(select from public.journey_categories c where c.id=m.journey_category and c.visible)))
 and (
  (target='project' and exists(select from public.projects p where p.id=target_id and p.visible and not p."isDemo"
    and p.category<>'all' and p.year ~ '^[0-9]{4}$'
    and public.journey_text_eligible(p.title,true)
    and public.journey_text_eligible(p.summary,true)
    and public.journey_text_eligible(p.description,true)
    and public.journey_text_eligible(p.problem,false)
    and public.journey_text_eligible(p.solution,false)
    and public.journey_text_eligible(p.contributions,false)
    and exists(select from public.project_categories c where c.id=p.category and c.visible)))
  or (target='achievement' and exists(select from public.achievements a where a.id=target_id and a.visible and not a."isDemo"
    and public.journey_text_eligible(a.title,true)
    and public.journey_text_eligible(a.issuer,not a.gallery)
    and public.journey_text_eligible(a.description,not a.gallery)
    and public.journey_text_eligible(a."issueDate",false)
    and (
      (a.gallery and a.image is not null and (a.year is null or a.year ~ '^[0-9]{4}$')
        and public.journey_text_eligible(a.location,false)
        and public.journey_text_eligible(a.event,false)
        and not exists(select from unnest(a.roles) role where not public.journey_text_eligible(role,false)))
      or (not a.gallery and a.year ~ '^[0-9]{4}$' and public.journey_text_eligible(a.duration,false))
    )
    and exists(select from public.achievement_categories c where c.id=a.kind and c.visible)))
  or (target='background' and exists(select from public.background b where b.section=target_section and b.id=target_id and b.visible and not b."isDemo"
    and public.journey_text_eligible(b.title,true)
    and public.journey_text_eligible(b.place,true)
    and public.journey_text_eligible(b.description,false)
    and public.journey_text_eligible(b.location,false)
    and public.journey_text_eligible(b.specialization,false)
    and public.journey_text_eligible(b.level,false)
    and public.journey_text_eligible(b.responsibilities,false)
    and public.journey_text_eligible(b.contributions,false)
    and exists(select from public.background_categories c where c.id=b.category_id and c.visible)))
 )
);