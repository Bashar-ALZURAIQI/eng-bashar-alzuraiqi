create table public.journey_categories (
  id text primary key,
  label public.translation not null,
  description public.translation,
  icon text not null default 'flag' check (icon in ('flag','education','work','award','community')),
  position integer not null default 0 check (position>=0),
  visible boolean not null default false,
  check (public.background_text_complete(label,true)),
  check (public.background_text_complete(description,false))
);
alter table public.journey_categories enable row level security;
revoke all on public.journey_categories from public,anon,authenticated;
grant select on public.journey_categories to anon,authenticated;
create policy journey_categories_public on public.journey_categories for select using (visible);
create policy journey_categories_owner on public.journey_categories for select to authenticated
 using ((select public.owner_session())='owner');

alter table public.background
  add column journey_category text references public.journey_categories(id) on delete restrict,
  add column journey_detail public.translation,
  add column journey_icon text check (journey_icon in ('flag','education','work','award','community')),
  add column journey_featured boolean not null default false,
  add constraint journey_metadata_scope check (
    section='journey' or (journey_category is null and journey_detail is null and journey_icon is null and not journey_featured)
  ),
  add constraint journey_detail_complete check (public.background_text_complete(journey_detail,false));
create index journey_category_idx on public.background(journey_category) where journey_category is not null;

-- Restrict Journey reads while retaining all existing policies and owner access.
create policy journey_anon_boundary on public.background as restrictive for select to anon
using (section<>'journey' or (
  not "isDemo" and
  btrim(title->>'en')<>'' and btrim(title->>'ar')<>'' and btrim(title->>'tr')<>'' and
  (journey_category is null or exists(select from public.journey_categories c where c.id=journey_category and c.visible))
));
create policy journey_member_boundary on public.background as restrictive for select to authenticated
using (section<>'journey' or (select public.owner_session())='owner' or (
  not "isDemo" and
  btrim(title->>'en')<>'' and btrim(title->>'ar')<>'' and btrim(title->>'tr')<>'' and
  (journey_category is null or exists(select from public.journey_categories c where c.id=journey_category and c.visible))
));

create policy journey_insert_rpc_only on public.background as restrictive for insert to authenticated
 with check (section<>'journey');
create policy journey_update_rpc_only on public.background as restrictive for update to authenticated
 using (section<>'journey') with check (section<>'journey');
create policy journey_delete_rpc_only on public.background as restrictive for delete to authenticated
 using (section<>'journey');

create table public.journey_links (
  section text not null default 'journey' check (section='journey'),
  milestone text not null,
  target text not null check (target in ('project','achievement','background')),
  target_id text not null,
  target_section text not null default '',
  primary key (milestone),
  foreign key (section,milestone) references public.background(section,id) on delete cascade,
  check ((target='background' and target_section<>'' and target_section<>'journey') or (target<>'background' and target_section=''))
);
alter table public.journey_links enable row level security;
revoke all on public.journey_links from public,anon,authenticated;
grant select on public.journey_links to anon,authenticated;
create policy journey_links_owner on public.journey_links for select to authenticated
 using ((select public.owner_session())='owner');
-- Each referenced record and its parent are filtered by their own public RLS.
create policy journey_links_public on public.journey_links for select using (
 exists(select from public.background m where m.section='journey' and m.id=milestone and m.visible and not m."isDemo")
 and (
  (target='project' and exists(select from public.projects p where p.id=target_id and p.visible and not p."isDemo"
    and btrim(p.title->>'en')<>'' and btrim(p.title->>'ar')<>'' and btrim(p.title->>'tr')<>''
    and exists(select from public.project_categories c where c.id=p.category and c.visible)))
  or (target='achievement' and exists(select from public.achievements a where a.id=target_id and a.visible and not a."isDemo"
    and btrim(a.title->>'en')<>'' and btrim(a.title->>'ar')<>'' and btrim(a.title->>'tr')<>''
    and exists(select from public.achievement_categories c where c.id=a.kind and c.visible)))
  or (target='background' and exists(select from public.background b where b.section=target_section and b.id=target_id and b.visible and not b."isDemo"
    and btrim(b.title->>'en')<>'' and btrim(b.title->>'ar')<>'' and btrim(b.title->>'tr')<>''
    and exists(select from public.background_categories c where c.id=b.category_id and c.visible)))
 )
);

-- Reuse the established live owner/AAL2 gate. Row and link share one snapshot and transaction.
create function public.write_journey(prior jsonb, draft jsonb, prior_link jsonb, next_link jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare
  key_id text := coalesce(prior->>'id',draft->>'id');
  current_row public.background;
  proposed public.background;
  current_link jsonb;
begin
  if public.owner_session() is distinct from 'owner' then raise insufficient_privilege; end if;
  if key_id is null or (draft is not null and (draft->>'id' is distinct from key_id or draft->>'section' is distinct from 'journey')) then
    raise invalid_parameter_value;
  end if;
  if prior is not null then
    select * into current_row from public.background where section='journey' and id=key_id for update;
    select to_jsonb(l) into current_link from public.journey_links l where milestone=key_id;
    if current_row.id is null or to_jsonb(current_row) is distinct from prior or current_link is distinct from prior_link then
      raise exception 'stale milestone' using errcode='40001';
    end if;
  end if;
  if draft is null then
    if prior is null then raise invalid_parameter_value; end if;
    delete from public.background where section='journey' and id=key_id;
    return key_id;
  end if;
  proposed := jsonb_populate_record(null::public.background,draft);
  if not public.background_text_complete(proposed.title,true)
    or not public.background_text_complete(proposed.description,false)
    or not public.background_text_complete(proposed.place,false)
    or not public.background_text_complete(proposed.location,false)
    or (proposed.website is not null and proposed.website !~ '^https://[^/@[:space:]]+([/?#]|$)')
    or (proposed.image is not null and not coalesce(
        ((proposed.image->>'src') ~ '^journey/[a-z0-9_-]+/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp|avif)$'
         or ((proposed.image->>'src') ~ '^https://[^/@[:space:]]+([/?#]|$)' and (proposed.image->>'src') !~* 'portfolio-private|/object/(sign|authenticated)/'))
         and public.background_text_complete(proposed.image->'alt',true),false))
    then raise invalid_parameter_value;
  end if;
  if next_link is not null and next_link is distinct from prior_link and not (
    (next_link->>'target'='project' and exists(select from public.projects where id=next_link->>'target_id'))
    or (next_link->>'target'='achievement' and exists(select from public.achievements where id=next_link->>'target_id'))
    or (next_link->>'target'='background' and exists(select from public.background where section=next_link->>'target_section' and id=next_link->>'target_id'))
  ) then raise invalid_parameter_value; end if;
  if prior is null then
    insert into public.background(section,id,title,place,description,period,kind,image,start_period,end_period,ongoing,location,website,position,visible,"isDemo",journey_category,journey_detail,journey_icon,journey_featured)
    values ('journey',key_id,proposed.title,proposed.place,proposed.description,proposed.period,'activity',proposed.image,proposed.start_period,proposed.end_period,proposed.ongoing,proposed.location,proposed.website,proposed.position,proposed.visible,proposed."isDemo",proposed.journey_category,proposed.journey_detail,proposed.journey_icon,proposed.journey_featured);
  else
    update public.background set title=proposed.title,place=proposed.place,description=proposed.description,period=proposed.period,image=proposed.image,
      start_period=proposed.start_period,end_period=proposed.end_period,ongoing=proposed.ongoing,location=proposed.location,website=proposed.website,
      position=proposed.position,visible=proposed.visible,"isDemo"=proposed."isDemo",journey_category=proposed.journey_category,
      journey_detail=proposed.journey_detail,journey_icon=proposed.journey_icon,journey_featured=proposed.journey_featured
    where section='journey' and id=key_id;
  end if;
  if next_link is distinct from prior_link then
    delete from public.journey_links where milestone=key_id;
    if next_link is not null then
      insert into public.journey_links(milestone,target,target_id,target_section)
      values (key_id,next_link->>'target',next_link->>'target_id',coalesce(next_link->>'target_section',''));
    end if;
  end if;
  return key_id;
end;
$$;
revoke all on function public.write_journey(jsonb,jsonb,jsonb,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.write_journey(jsonb,jsonb,jsonb,jsonb) to authenticated;

create function public.write_journey_category(prior jsonb,draft jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare
  key_id text:=coalesce(prior->>'id',draft->>'id');
  current_row jsonb;
  proposed public.journey_categories;
begin
  if public.owner_session() is distinct from 'owner' then raise insufficient_privilege; end if;
  if key_id is null or (draft is not null and draft->>'id' is distinct from key_id) then raise invalid_parameter_value; end if;
  if prior is not null then
    select to_jsonb(c) into current_row from public.journey_categories c where id=key_id for update;
    if current_row is distinct from prior then raise exception 'stale journey category' using errcode='40001'; end if;
  end if;
  if draft is null then
    if prior is null then raise invalid_parameter_value; end if;
    delete from public.journey_categories where id=key_id;
  else
    proposed:=jsonb_populate_record(null::public.journey_categories,draft);
    if prior is null then
      insert into public.journey_categories select proposed.*;
    else
      update public.journey_categories set label=proposed.label,description=proposed.description,icon=proposed.icon,position=proposed.position,visible=proposed.visible where id=key_id;
    end if;
  end if;
  return key_id;
end;
$$;
revoke all on function public.write_journey_category(jsonb,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.write_journey_category(jsonb,jsonb) to authenticated;