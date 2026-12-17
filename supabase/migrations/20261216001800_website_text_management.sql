-- Phase 10 website text management over the existing page_content table.
-- Adds an allowlisted eligibility predicate for public reads and validation
-- for managed website keys. Legacy rows and contactCopy rows stay intact.

create function public.website_text_spec(p_page text, p_key text)
returns table(required boolean, tokens text[])
language sql immutable security invoker set search_path='' as $$
  select s.required, s.tokens
  from (values
    ('about','about.all',true,array[]::text[]),
    ('about','about.categories',true,array[]::text[]),
    ('about','about.demo',false,array[]::text[]),
    ('about','about.education',true,array[]::text[]),
    ('about','about.experience',true,array[]::text[]),
    ('about','about.external',true,array[]::text[]),
    ('about','about.featured',true,array[]::text[]),
    ('about','about.focus',false,array[]::text[]),
    ('about','about.kicker',true,array[]::text[]),
    ('about','about.languages',true,array[]::text[]),
    ('about','about.leadership',true,array[]::text[]),
    ('about','about.native',true,array[]::text[]),
    ('about','about.pcb',true,array[]::text[]),
    ('about','about.preview.badge',true,array[]::text[]),
    ('about','about.preview.more',true,array[]::text[]),
    ('about','about.skills',true,array[]::text[]),
    ('about','about.story',false,array[]::text[]),
    ('about','about.timeline',true,array[]::text[]),
    ('about','about.title',true,array[]::text[]),
    ('about','about.who',true,array[]::text[]),
    ('achievementCopy','heading',true,array[]::text[]),
    ('achievementCopy','intro',false,array[]::text[]),
    ('achievementCopy','photoIntro',false,array[]::text[]),
    ('achievementCopy','photos',true,array[]::text[]),
    ('achievements','achievements.all',true,array[]::text[]),
    ('achievements','achievements.allPhotos',true,array[]::text[]),
    ('achievements','achievements.close',true,array[]::text[]),
    ('achievements','achievements.demo',true,array[]::text[]),
    ('achievements','achievements.document',true,array[]::text[]),
    ('achievements','achievements.empty',true,array[]::text[]),
    ('achievements','achievements.id',true,array[]::text[]),
    ('achievements','achievements.image',true,array[]::text[]),
    ('achievements','achievements.next',true,array[]::text[]),
    ('achievements','achievements.noPreview',true,array[]::text[]),
    ('achievements','achievements.pages',true,array[]::text[]),
    ('achievements','achievements.pdf',true,array[]::text[]),
    ('achievements','achievements.photoDemo',true,array[]::text[]),
    ('achievements','achievements.previous',true,array[]::text[]),
    ('achievements','achievements.restore',true,array[]::text[]),
    ('achievements','achievements.sample',true,array[]::text[]),
    ('achievements','achievements.search',true,array[]::text[]),
    ('achievements','achievements.verify',true,array[]::text[]),
    ('achievements','achievements.view',true,array[]::text[]),
    ('achievements','achievements.zoom',true,array[]::text[]),
    ('contact','contact.copied',true,array[]::text[]),
    ('contact','contact.copy',true,array[]::text[]),
    ('contact','contact.draft',true,array[]::text[]),
    ('contact','contact.email',true,array[]::text[]),
    ('contact','contact.failed',true,array[]::text[]),
    ('contact','contact.message',true,array[]::text[]),
    ('contact','contact.reply',true,array[]::text[]),
    ('contact','contact.sender',true,array[]::text[]),
    ('contact','contact.subject',true,array[]::text[]),
    ('contact','contact.title',true,array[]::text[]),
    ('footer','footer.built',false,array[]::text[]),
    ('footer','footer.copyright',true,array['{year}','{name}']),
    ('footer','footer.rights',true,array[]::text[]),
    ('hero','hero.areas',true,array[]::text[]),
    ('hero','hero.cta.contact',true,array[]::text[]),
    ('hero','hero.cta.projects',true,array[]::text[]),
    ('hero','hero.greeting',true,array[]::text[]),
    ('hero','hero.open',true,array['{name}']),
    ('hero','hero.social',true,array[]::text[]),
    ('home','home.achievements.badge',true,array[]::text[]),
    ('home','home.achievements.cta',true,array[]::text[]),
    ('home','home.achievements.title',true,array[]::text[]),
    ('home','home.contactNote',false,array[]::text[]),
    ('home','home.docker',true,array[]::text[]),
    ('home','home.featured.badge',true,array[]::text[]),
    ('home','home.featured.cta',true,array[]::text[]),
    ('home','home.featured.title',true,array[]::text[]),
    ('home','home.journey.badge',true,array[]::text[]),
    ('home','home.journey.cta',true,array[]::text[]),
    ('home','home.journey.title',true,array[]::text[]),
    ('home','home.model',true,array[]::text[]),
    ('home','home.navigation',true,array[]::text[]),
    ('home','home.nlp',true,array[]::text[]),
    ('home','home.present',true,array[]::text[]),
    ('home','home.samples',false,array[]::text[]),
    ('home','home.skills.badge',true,array[]::text[]),
    ('home','home.skills.cta',true,array[]::text[]),
    ('home','home.skills.title',true,array[]::text[]),
    ('lang','lang.label',true,array[]::text[]),
    ('menu','menu.close',true,array[]::text[]),
    ('menu','menu.open',true,array[]::text[]),
    ('nav','nav.about',true,array[]::text[]),
    ('nav','nav.achievements',true,array[]::text[]),
    ('nav','nav.contact',true,array[]::text[]),
    ('nav','nav.home',true,array[]::text[]),
    ('nav','nav.projects',true,array[]::text[]),
    ('notfound','notfound.body',true,array[]::text[]),
    ('notfound','notfound.cta',true,array[]::text[]),
    ('notfound','notfound.title',true,array[]::text[]),
    ('projects','projects.back',true,array[]::text[]),
    ('projects','projects.close',true,array[]::text[]),
    ('projects','projects.contributions',true,array[]::text[]),
    ('projects','projects.demo',true,array[]::text[]),
    ('projects','projects.docs',true,array[]::text[]),
    ('projects','projects.empty',true,array[]::text[]),
    ('projects','projects.featured',true,array[]::text[]),
    ('projects','projects.features',true,array[]::text[]),
    ('projects','projects.heading',true,array[]::text[]),
    ('projects','projects.images',true,array[]::text[]),
    ('projects','projects.live',true,array[]::text[]),
    ('projects','projects.overview',true,array[]::text[]),
    ('projects','projects.problem',true,array[]::text[]),
    ('projects','projects.related',true,array[]::text[]),
    ('projects','projects.results',true,array[]::text[]),
    ('projects','projects.search',true,array[]::text[]),
    ('projects','projects.solution',true,array[]::text[]),
    ('projects','projects.source',true,array[]::text[]),
    ('projects','projects.subtitle',false,array[]::text[]),
    ('projects','projects.tech',true,array[]::text[]),
    ('projects','projects.view',true,array[]::text[]),
    ('projects','projects.zoom',true,array[]::text[]),
    ('theme','theme.dark',true,array[]::text[]),
    ('theme','theme.label',true,array[]::text[]),
    ('theme','theme.light',true,array[]::text[]),
    ('theme','theme.midnight',true,array[]::text[])
  ) as s(page, key, required, tokens)
  where s.page = p_page and s.key = p_key;
$$;
revoke all on function public.website_text_spec(text,text) from public, anon, authenticated, service_role;
grant execute on function public.website_text_spec(text,text) to anon, authenticated, service_role;

-- Complete EN/AR/TR copy with no unsafe markup/control characters and only
-- the placeholders allowed for the key. Optional copy is all-blank or complete.
create function public.website_text_eligible(p_page text, p_key text, p_value jsonb)
returns boolean
language sql immutable security invoker set search_path='' as $$
  select coalesce((
    select count(*) = 3
      and bool_and(case when checked.filled then checked.valid else not spec.required end)
      and bool_or(checked.filled) = bool_and(checked.filled)
    from public.website_text_spec(p_page, p_key) spec
    cross join unnest(array['en','ar','tr']) as lang(code)
    cross join lateral (
      select btrim(
        coalesce(case when jsonb_typeof(p_value -> lang.code) = 'string' then p_value ->> lang.code end, ''),
        E' \t\n\r\f\v' || U&'\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF'
      ) as value
    ) text_value
    cross join lateral (
      select
        text_value.value <> '' as filled,
        text_value.value <> ''
          and char_length(text_value.value) <= 600
          and text_value.value !~ '[<>]'
          and translate(text_value.value, E'\t\n\r', '') !~ '[[:cntrl:]]'
          and replace(replace(text_value.value,
                '{year}', case when '{year}' = any(spec.tokens) then '' else '{year}' end),
                '{name}', case when '{name}' = any(spec.tokens) then '' else '{name}' end) !~ '[{}]'
        as valid
    ) checked
  ), false)
  and p_value is not null
  and jsonb_typeof(p_value) = 'object'
  and jsonb_typeof(p_value -> 'en') = 'string'
  and jsonb_typeof(p_value -> 'ar') = 'string'
  and jsonb_typeof(p_value -> 'tr') = 'string';
$$;
revoke all on function public.website_text_eligible(text,text,jsonb) from public, anon, authenticated, service_role;
grant execute on function public.website_text_eligible(text,text,jsonb) to anon, authenticated, service_role;

-- Managed website keys are validated on write. Known legacy unreferenced rows
-- keep their data and remain owner-readable; arbitrary keys are rejected.
create function public.validate_website_copy()
returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if new.page = 'contactCopy' then
    return new;
  end if;
  if not exists(select 1 from public.website_text_spec(new.page, new.key)) then
    if exists(select 1 from (values
      ('hero','hero.unavailable'),
      ('home','home.demoNote'),
      ('projects','projects.title'),
      ('projects','projects.ai'),
      ('projects','projects.outcomes'),
      ('projects','projects.repo'),
      ('projects','projects.gallery'),
      ('projects','projects.links'),
      ('achievements','achievements.download'),
      ('achievements','achievements.title'),
      ('achievements','achievements.certificates'),
      ('achievements','achievements.awards'),
      ('achievements','achievements.research'),
      ('contact','contact.required'),
      ('contact','contact.invalid'),
      ('contact','contact.subtitle'),
      ('contact','contact.socials'),
      ('contact','contact.copyHint'),
      ('contact','contact.note'),
      ('timeline','timeline.present'),
      ('skills','skills.legend')
    ) as legacy(page, key)
    where legacy.page = new.page and legacy.key = new.key) then
      return new;
    end if;
    raise exception 'Unknown website text key' using errcode = '23514';
  end if;
  if not public.website_text_eligible(new.page, new.key, new.value) then
    raise exception 'Invalid website text' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.validate_website_copy() from public, anon, authenticated, service_role;
create trigger page_content_website_copy
  before insert or update on public.page_content
  for each row execute function public.validate_website_copy();

-- Public callers receive only allowlisted, eligible website text rows.
-- contactCopy keeps its own Phase 09.9 restrictive policies.
create policy website_copy_public on public.page_content as restrictive for select to anon
  using (page = 'contactCopy' or public.website_text_eligible(page, key, value));
create policy website_copy_member on public.page_content as restrictive for select to authenticated
  using (page = 'contactCopy' or (select public.owner_session()) = 'owner'
    or public.website_text_eligible(page, key, value));
