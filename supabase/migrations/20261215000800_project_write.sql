create function public.write_project(prior jsonb, draft jsonb)
returns text language plpgsql security invoker set search_path = ''
as $$
declare
  key_id text := coalesce(prior->>'id', draft->>'id');
  old_row public.projects;
  new_row public.projects;
  children jsonb;
begin
  if public.owner_session() is distinct from 'owner' then
    raise insufficient_privilege;
  end if;
  if prior is not null then
    select * into old_row from public.projects where id=key_id for update;
    select coalesce(jsonb_agg(to_jsonb(i)), '[]') into children
      from public.project_items i where project_id=key_id;
    if old_row.id is null or to_jsonb(old_row) is distinct from (prior-'project_items')
      or not (children @> (prior->'project_items') and children <@ (prior->'project_items'))
      or prior->'project_items' is null then
      raise exception 'stale project' using errcode='40001';
    end if;
    if draft is null then
      delete from public.projects where id=key_id;
      if not found then raise insufficient_privilege; end if;
      return key_id;
    end if;
  end if;
  new_row := jsonb_populate_record(null::public.projects, draft);
  if new_row.id is distinct from key_id or new_row.category='all'
    or jsonb_typeof(draft->'project_items') is distinct from 'array' then
    raise exception 'invalid project';
  end if;
  if prior is null then
    insert into public.projects select new_row.*;
  else
    update public.projects set slug=new_row.slug, category=new_row.category,
      title=new_row.title, summary=new_row.summary, description=new_row.description,
      year=new_row.year, image=new_row.image, "imageAlt"=new_row."imageAlt",
      problem=new_row.problem, solution=new_row.solution, contributions=new_row.contributions,
      "repoUrl"=new_row."repoUrl", "demoUrl"=new_row."demoUrl", featured=new_row.featured,
      "isDemo"=new_row."isDemo", position=new_row.position where id=key_id;
    if not found then raise insufficient_privilege; end if;
    delete from public.project_items where project_id=key_id;
  end if;
  insert into public.project_items(project_id,kind,position,visible,label,link,technology)
    select key_id,i.kind,i.position,i.visible,i.label,i.link,i.technology
    from jsonb_populate_recordset(null::public.project_items,draft->'project_items') i;
  return key_id;
end;
$$;
revoke all on function public.write_project(jsonb,jsonb) from public, anon, authenticated, service_role;
grant execute on function public.write_project(jsonb,jsonb) to authenticated;
