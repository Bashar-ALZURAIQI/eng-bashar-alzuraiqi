-- The private schema stays outside PostgREST. site_owner remains revoked.
grant usage on schema portfolio_private to authenticated;
grant select,insert,delete on portfolio_private.documents to authenticated;
alter policy deny_client_documents on portfolio_private.documents to anon;
create policy documents_boundary on portfolio_private.documents as restrictive for all to authenticated
  using ((select public.owner_session())='owner')
  with check ((select public.owner_session())='owner');
create policy owner_documents on portfolio_private.documents for all to authenticated
  using ((select public.owner_session())='owner')
  with check ((select public.owner_session())='owner');

create function public.achievement_documents(record_id text)
returns text[] language plpgsql stable security invoker set search_path=''
as $$
begin
  if public.owner_session() is distinct from 'owner' then raise insufficient_privilege; end if;
  return array(select d.object_path from portfolio_private.documents d
    join public.achievements a on a.id=d.achievement_id
    where a.id=record_id and not a.gallery order by d.object_path);
end;
$$;

create function public.write_achievement(prior jsonb,draft jsonb)
returns text language plpgsql security invoker set search_path=''
as $$
declare
  k text := coalesce(prior->>'id',draft->>'id');
  old_row public.achievements;
  n public.achievements;
  children jsonb;
  files text[];
begin
  if public.owner_session() is distinct from 'owner' then raise insufficient_privilege; end if;
  if prior is not null then
    select * into old_row from public.achievements where id=k and not gallery for update;
    select coalesce(jsonb_agg(to_jsonb(i) order by position),'[]') into children
      from public.achievement_images i where achievement_id=k;
    files:=public.achievement_documents(k);
    if old_row.id is null or to_jsonb(old_row) is distinct from prior-'achievement_images'-'documents'
      or children is distinct from prior->'achievement_images'
      or to_jsonb(files) is distinct from prior->'documents' then
      raise exception 'stale achievement' using errcode='40001';
    end if;
    delete from portfolio_private.documents where achievement_id=k;
    if draft is null then
      delete from public.achievements where id=k and not gallery;
      if not found then raise insufficient_privilege; end if;
      return k;
    end if;
  end if;
  n:=jsonb_populate_record(null::public.achievements,draft);
  if n.id is distinct from k or n.gallery is not false or n.year !~ '^[0-9]{4}$'
    or jsonb_typeof(draft->'achievement_images') is distinct from 'array'
    or jsonb_typeof(draft->'documents') is distinct from 'array'
    or (draft-'documents')::text ~* 'portfolio-private|/object/(sign|authenticated)/' then
    raise exception 'invalid achievement';
  end if;
  if prior is null then
    insert into public.achievements select n.*;
  else
    update public.achievements set kind=n.kind, position=n.position, title=n.title,
      description=n.description, issuer=n.issuer, year=n.year, "issueDate"=n."issueDate",
      duration=n.duration, url=n.url, "credentialId"=n."credentialId", "credentialUrl"=n."credentialUrl",
      "verifyUrl"=n."verifyUrl", "fileUrl"=n."fileUrl", "allowDownload"=n."allowDownload",
      "isDemo"=n."isDemo", image=n.image where id=k and not gallery;
    if not found then raise insufficient_privilege; end if;
    delete from public.achievement_images where achievement_id=k;
  end if;
  insert into public.achievement_images(achievement_id,position,visible,src,caption)
    select k,i.position,i.visible,i.src,i.caption
    from jsonb_populate_recordset(null::public.achievement_images,draft->'achievement_images') i;
  insert into portfolio_private.documents(achievement_id,object_path)
    select k,value from jsonb_array_elements_text(draft->'documents');
  return k;
end;
$$;

-- Only exact managed objects, after detachment. Check hidden records as well.
create function public.unused_certificate(object_name text)
returns boolean language plpgsql security invoker set search_path=''
as $$
declare
  rel text;
  used boolean;
begin
  if public.owner_session() is distinct from 'owner' then raise insufficient_privilege; end if;
  if object_name !~ '^credentials/[a-z0-9_-]+/[0-9a-f-]{36}[.]pdf$'
    or not exists(select 1 from storage.objects where bucket_id='portfolio-downloads'
      and name=object_name and owner_id=auth.uid()::text) then return false; end if;
  foreach rel in array array['profile','social_links','page_content','subjects','spoken_languages',
    'background','skill_groups','skills','project_categories','projects','project_items',
    'achievement_categories','achievements','achievement_images'] loop
    execute format('select exists(select from public.%I t where strpos(lower(to_jsonb(t)::text),$1)>0)',rel)
      into used using split_part(object_name,'/',3);
    if used then return false; end if;
  end loop;
  return true;
end;
$$;
revoke all on function public.write_achievement(jsonb,jsonb), public.achievement_documents(text),
  public.unused_certificate(text) from public, anon, authenticated, service_role;
grant execute on function public.write_achievement(jsonb,jsonb), public.achievement_documents(text),
  public.unused_certificate(text) to authenticated;
