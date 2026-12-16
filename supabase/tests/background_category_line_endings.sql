-- Read-only regression on a local database with migration 012 installed.
-- Reproduce both old comparisons from the same stored function bodies.
do $test$
declare
  item record;
  lf text;
  win text;
begin
  for item in select * from (values
    ('public.write_background(jsonb,jsonb)', 44,
     '42fcebc9786aceac2d0d1f2765a28fa3', '4ebfd1e966cb9766cbf7aad9894a73b0'),
    ('public.background_text_complete(jsonb,boolean)', 4,
     '368e2e3f14e543606caca1652a56eb3f', 'd09e265018d40b7d3a6831dcb69c2e24')
  ) as checks(signature, breaks, old_hash, expected)
  loop
    select replace(prosrc, chr(13)||chr(10), chr(10)) into strict lf
      from pg_proc where oid=item.signature::regprocedure;
    win := replace(lf, chr(10), chr(13)||chr(10));
    if length(win)-length(lf) <> item.breaks or md5(win) <> item.old_hash
       or md5(lf) = item.old_hash or md5(lf) <> item.expected
       or md5(replace(win, chr(13), '')) <> item.expected
       or md5(lf || ' ') = item.expected then
      raise exception 'Line-ending regression: %', item.signature;
    end if;
    raise notice '%: CRLF %, LF %', item.signature, md5(win), md5(lf);
  end loop;
end;
$test$;
