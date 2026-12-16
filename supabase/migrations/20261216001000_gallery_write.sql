alter table public.achievement_images add column alt public.translation;

create function public.write_gallery(prior jsonb,draft jsonb)
returns text language plpgsql security invoker set search_path=''
as $$
declare
  k text:=coalesce(prior->>'id',draft->>'id');
  previous public.achievements;
  n public.achievements;
  children jsonb;
begin
  if public.owner_session() is distinct from 'owner' then raise insufficient_privilege; end if;
  if prior is not null then
    select * into previous from public.achievements where id=k and gallery for update;
    perform 1 from public.achievement_images where achievement_id=k for update;
    select coalesce(jsonb_agg(to_jsonb(i) order by position),'[]') into children
      from public.achievement_images i where achievement_id=k;
    if previous.id is null or to_jsonb(previous) is distinct from prior-'achievement_images'
      or children is distinct from prior->'achievement_images' then
      raise exception 'stale album' using errcode='40001';
    end if;
    if draft is null then
      delete from public.achievements where id=k and gallery;
      if not found then raise insufficient_privilege; end if;
      return k;
    end if;
  end if;

  n:=jsonb_populate_record(null::public.achievements,draft);
  children:=draft->'achievement_images';
  if n.id is distinct from k or n.gallery is not true or n.image is null
    or btrim(n.title->>'en')='' or btrim(n.title->>'ar')='' or btrim(n.title->>'tr')=''
    or jsonb_typeof(children) is distinct from 'array'
    or draft::text ~* 'portfolio-private|/object/(sign|authenticated)/'
    or (n.roles is not null and cardinality(n.roles) is distinct from cardinality(n.people))
    or not exists(select 1 from jsonb_array_elements(children) i
      where i->>'src'=n.image and i->>'position'='0' and i->>'visible'='true')
    or (select count(distinct i->>'src') from jsonb_array_elements(children) i)<>jsonb_array_length(children)
  then raise exception 'invalid gallery entry' using errcode='22023'; end if;
  if prior is null then
    insert into public.achievements(id,gallery,kind,position,visible,"isDemo",title,description,
      issuer,location,event,year,"issueDate",people,roles,image)
    values(k,true,n.kind,n.position,n.visible,n."isDemo",n.title,n.description,
      n.issuer,n.location,n.event,n.year,n."issueDate",n.people,n.roles,n.image);
  else
    update public.achievements set kind=n.kind,position=n.position,visible=n.visible,"isDemo"=n."isDemo",
      title=n.title,description=n.description,issuer=n.issuer,location=n.location,event=n.event,
      year=n.year,"issueDate"=n."issueDate",people=n.people,roles=n.roles,image=n.image
      where id=k and gallery;
    if not found then raise insufficient_privilege; end if;
    delete from public.achievement_images where achievement_id=k;
  end if;
  insert into public.achievement_images(achievement_id,position,visible,src,caption,alt)
    select k,i.position,i.visible,i.src,i.caption,i.alt
    from jsonb_populate_recordset(null::public.achievement_images,children) i;
  return k;
end;
$$;
revoke all on function public.write_gallery(jsonb,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.write_gallery(jsonb,jsonb) to authenticated;
