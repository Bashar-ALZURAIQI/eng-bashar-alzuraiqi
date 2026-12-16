-- Resolve validated public logo paths in the active environment without rewriting stored URLs.
alter table public.skills drop constraint skill_urls,
  add constraint skill_urls check (
    (website is null or website ~ '^https://[^/@[:space:]]+([/?#]|$)')
    and (logo is null
      or logo ~ '^skills/[a-z0-9_-]+/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp|avif)$'
      or (logo ~ '^https://[^/@[:space:]]+([/?#]|$)'
        and logo !~* 'portfolio-private|/object/(sign|authenticated)/')));