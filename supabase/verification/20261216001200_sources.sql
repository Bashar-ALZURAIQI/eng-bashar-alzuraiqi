-- Postcondition fragment for the LF-only 20261216001200 transaction.
-- Run before recording the version, alongside all existing non-source checks.
-- The migration input was normalized BEFORE execution. Require exact stored bytes.
do $verify_sources$
declare
  item record;
  actual text;
begin
  for item in select * from (values
    ('public.write_background(jsonb,jsonb)', '4ebfd1e966cb9766cbf7aad9894a73b0'),
    ('public.background_text_complete(jsonb,boolean)', 'd09e265018d40b7d3a6831dcb69c2e24')
  ) as checks(signature, expected)
  loop
    select md5(prosrc) into actual from pg_proc where oid=to_regprocedure(item.signature);
    if actual is distinct from item.expected then
      raise exception 'Source mismatch for %: expected %, got %',
        item.signature, item.expected, coalesce(actual, 'missing');
    end if;
  end loop;
end;
$verify_sources$;
