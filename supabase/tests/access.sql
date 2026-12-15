insert into skill_groups(id,icon,label) values ('hidden','cpu','{"en":"Test","ar":"اختبار","tr":"Test"}');
insert into skills(group_id,skill,visible) values ('hidden','child',true);
do $$
declare r text; tbl record;
begin
  foreach r in array array['anon','authenticated'] loop
    for tbl in select relname,relrowsecurity from pg_class
      where relnamespace='public'::regnamespace and relkind='r' loop
      if not tbl.relrowsecurity or not has_table_privilege(r,tbl.relname,'select')
        or has_table_privilege(r,tbl.relname,'truncate,references,trigger')
        or (r='anon' and has_table_privilege(r,tbl.relname,'insert,update,delete'))
      then raise exception 'incorrect access % %',r,tbl.relname; end if;
    end loop;
    execute 'set local role ' || r;
    if exists(select from skills where group_id='hidden') then raise exception 'hidden child'; end if;
    begin
      insert into skills(group_id,skill) values ('hidden','unauthorized');
      raise exception 'unexpected insert';
    exception when insufficient_privilege then null; end;
    begin
      update skills set visible=false where group_id='hidden';
      if found then raise exception 'unexpected update'; end if;
      delete from skills where group_id='hidden';
      if found then raise exception 'unexpected delete'; end if;
    exception when insufficient_privilege then null; end;
    reset role;
    raise notice '% access OK',r;
  end loop;
end $$;
