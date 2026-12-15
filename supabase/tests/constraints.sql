-- Run in a transaction that is rolled back.
do $$
declare
  t translation := '{"en":"Test","ar":"اختبار","tr":"Test"}';
begin
  insert into achievement_categories(id,slug,label) values ('qa','qa',t);
  insert into achievements(id,kind,title,description,issuer,year) values ('qa','qa',t,t,t,'2026');
  begin
    delete from achievement_categories where id='qa';
    raise exception 'orphan allowed';
  exception when foreign_key_violation then null; end;
  begin
    insert into achievement_categories(id,slug,label) values ('qa2','qa',t);
    raise exception 'duplicate slug';
  exception when unique_violation then null; end;
  begin
    update achievements set title='{"en":"Test"}' where id='qa';
    raise exception 'translation missing';
  exception when check_violation then null; end;
  begin
    update achievements set "fileUrl"='https://example.org/test.pdf' where id='qa';
    raise exception 'unapproved download';
  exception when check_violation then null; end;
  raise notice 'constraints OK';
end $$;
