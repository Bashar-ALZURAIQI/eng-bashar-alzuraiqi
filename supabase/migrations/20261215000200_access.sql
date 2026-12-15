grant select on public.profile to anon, authenticated;
create policy read_visible on public.profile for select to anon, authenticated
  using (visible);

grant select on public.social_links to anon, authenticated;
create policy read_visible on public.social_links for select to anon, authenticated
  using (visible);

grant select on public.page_content to anon, authenticated;
create policy read_visible on public.page_content for select to anon, authenticated
  using (visible);

grant select on public.subjects to anon, authenticated;
create policy read_visible on public.subjects for select to anon, authenticated
  using (visible);

grant select on public.spoken_languages to anon, authenticated;
create policy read_visible on public.spoken_languages for select to anon, authenticated
  using (visible);

grant select on public.background to anon, authenticated;
create policy read_visible on public.background for select to anon, authenticated
  using (visible);

grant select on public.skill_groups to anon, authenticated;
create policy read_visible on public.skill_groups for select to anon, authenticated
  using (visible);

grant select on public.skills to anon, authenticated;
create policy read_visible on public.skills for select to anon, authenticated
  using (visible and exists (select 1 from public.skill_groups parent where parent.id = skills.group_id));

grant select on public.project_categories to anon, authenticated;
create policy read_visible on public.project_categories for select to anon, authenticated
  using (visible);

grant select on public.projects to anon, authenticated;
create policy read_visible on public.projects for select to anon, authenticated
  using (visible and exists (select 1 from public.project_categories parent where parent.id = projects.category));

grant select on public.project_items to anon, authenticated;
create policy read_visible on public.project_items for select to anon, authenticated
  using (visible and exists (select 1 from public.projects parent where parent.id = project_items.project_id));

grant select on public.achievement_categories to anon, authenticated;
create policy read_visible on public.achievement_categories for select to anon, authenticated
  using (visible);

grant select on public.achievements to anon, authenticated;
create policy read_visible on public.achievements for select to anon, authenticated
  using (visible and exists (select 1 from public.achievement_categories parent where parent.id = achievements.kind));

grant select on public.achievement_images to anon, authenticated;
create policy read_visible on public.achievement_images for select to anon, authenticated
  using (visible and exists (select 1 from public.achievements parent where parent.id = achievement_images.achievement_id));
