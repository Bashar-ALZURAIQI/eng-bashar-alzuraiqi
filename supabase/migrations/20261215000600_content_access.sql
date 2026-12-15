-- Preserve the original public predicates, including parent visibility.
-- Separate SELECT policies so anon never requires EXECUTE on the owner RPC.
do $$
declare
  t text;
  original text;
  allowed constant text := '(select public.owner_session()) = ''owner''';
begin
  foreach t in array array[
    'profile','social_links','page_content','subjects','spoken_languages',
    'background','skill_groups','skills','project_categories','projects',
    'project_items','achievement_categories','achievements','achievement_images'
  ] loop
    select qual into strict original from pg_policies
      where schemaname = 'public' and tablename = t and policyname = 'read_visible';
    execute format('alter policy read_visible on public.%I to anon', t);
    execute format('create policy member_read on public.%I for select to authenticated using ((%s) or %s)', t, original, allowed);
    execute format('create policy owner_insert on public.%I for insert to authenticated with check (%s)', t, allowed);
    execute format('create policy owner_update on public.%I for update to authenticated using (%s) with check (%s)', t, allowed, allowed);
    execute format('create policy owner_delete on public.%I for delete to authenticated using (%s)', t, allowed);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
