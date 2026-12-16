-- Use the existing multilingual predicate and keep all existing source rows.
create function public.contact_value_valid(kind text, value text)
returns boolean language sql immutable security invoker set search_path='' as $$
  select coalesce(length(value) <= 2048 and case
    when kind='email' then length(value)<=254 and value ~ '^[A-Za-z0-9.!+_%-]+@[A-Za-z0-9-]+([.][A-Za-z0-9-]+)+$'
    when kind='phone' then value ~ '^[+]?[0-9]{7,15}$'
    when kind='whatsapp' then value ~ '^https://wa[.]me/[0-9]{7,15}/?$'
    when kind='telegram' then value ~ '^https://t[.]me/[A-Za-z0-9_]{5,32}/?$'
    when kind='location' then btrim(value)<>'' and value !~ '[[:cntrl:]<>]'
    when kind in ('website','custom','social') then
      value ~ '^https://([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?[.])+[a-zA-Z]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(:[0-9]{1,5})?([/?#]|$)'
      and coalesce(substring(value from '^https://[^/?#]+:([0-9]{1,5})([/?#]|$)')::integer,443) between 1 and 65535
      and value !~ '[[:space:][:cntrl:]\\<>"]'
      and value !~* '^[^/?#]+//[^/?#]*[.]?(localhost|local|internal)([:/?#]|$)|portfolio-private|/object/(sign|authenticated)/|[?&]token='
    else false end,false);
$$;
revoke all on function public.contact_value_valid(text,text) from public,anon,authenticated;
grant execute on function public.contact_value_valid(text,text) to authenticated,service_role;

create table public.contact_channels (
  id text primary key,
  kind text not null check (kind in ('email','phone','whatsapp','telegram','location','website','custom')),
  label public.translation not null,
  description public.translation,
  value text not null,
  localized_value public.translation,
  icon text not null default 'auto' check (icon in ('auto','mail','phone','pin','link','message')),
  position integer not null default 0 check (position>=0),
  visible boolean not null default false,
  draft boolean not null default true,
  preferred boolean not null default false,
  placements text[] not null default array['contact']::text[],
  revision bigint not null default 0,
  check (public.contact_value_valid(kind,value)),
  check (placements <@ array['home','about','contact','footer','profile']::text[] and array_position(placements,null) is null)
);
create unique index contact_channels_unique_value on public.contact_channels(kind,lower(value));
create unique index contact_channels_preferred on public.contact_channels((true)) where preferred;

-- Preserve the approved public correspondence address. Never read from auth.users.
insert into public.contact_channels(id,kind,label,value,position,visible,draft,preferred,placements)
select 'professional-email','email','{"en":"Professional email","ar":"البريد المهني","tr":"Profesyonel e-posta"}',
 email,position,visible,false,true,array['home','contact','footer']
from public.profile where id='owner';

alter table public.contact_channels enable row level security;
revoke all on public.contact_channels from public,anon,authenticated;
grant select,insert,update,delete on public.contact_channels to authenticated;
create policy owner_contact_channels on public.contact_channels for all to authenticated
 using ((select public.owner_session())='owner') with check ((select public.owner_session())='owner');

-- Keep legacy social labels as stable keys; platform and account name are independent.
alter table public.social_links drop constraint social_links_label_check,
 add column platform text,
 add column display_name text,
 add column username text,
 add column translated_label public.translation,
 add column description public.translation,
 add column icon text not null default 'auto' check (icon in ('auto','mail','phone','pin','link','message')),
 add column featured boolean not null default false,
 add column draft boolean not null default false,
 add column placements text[] not null default array['home','contact','footer']::text[],
 add column revision bigint not null default 0,
 add constraint social_placements_valid check (
   placements <@ array['home','about','contact','footer','profile']::text[] and array_position(placements,null) is null
 ),
 add constraint social_managed_fields check (platform is null or (
   length(btrim(platform)) between 1 and 60 and length(btrim(display_name)) between 1 and 100
   and display_name is not null and public.contact_value_valid('social',url)
 ));
create unique index social_links_unique_account on public.social_links(lower(coalesce(platform,label)),lower(rtrim(url,'/'))) where url is not null;

-- The public projection below omits private values and raw placement state.
drop policy read_visible on public.social_links;
alter policy member_read on public.social_links using ((select public.owner_session())='owner');
revoke select on public.social_links from anon;
revoke select on public.profile from anon,authenticated;
grant select (id,position,visible,name,"shortName",brand,"portraitUrl",location,role,tagline,about,"aboutExtended",interests)
 on public.profile to anon,authenticated;

-- Public policy calls the pure eligibility helper introduced by 016.
create policy contact_copy_public on public.page_content as restrictive for select to anon
 using (page<>'contactCopy' or public.journey_text_eligible(value,true));
create policy contact_copy_member on public.page_content as restrictive for select to authenticated
 using (page<>'contactCopy' or (select public.owner_session())='owner' or public.journey_text_eligible(value,true));
create policy contact_subject_public on public.subjects as restrictive for select to anon
 using (public.journey_text_eligible(label,true));
create policy contact_subject_member on public.subjects as restrictive for select to authenticated
 using ((select public.owner_session())='owner' or public.journey_text_eligible(label,true));

-- Presentation-only projection. A definer is necessary because the underlying values and placements
-- must be unavailable to public callers, including through PostgREST embedded joins.
create function public.contact_presentation()
returns table(surface text,id text,kind text,platform text,name text,label public.translation,
 description public.translation,value text,icon text,"position" integer,preferred boolean,localized_value public.translation)
language sql stable security definer set search_path='' as $$
 select p.surface,c.id,c.kind,null::text,null::text,c.label,c.description,case when c.kind='location' then c.localized_value->>'en' else c.value end,c.icon,c.position,c.preferred,case when c.kind='location' then c.localized_value else null::public.translation end
 from public.contact_channels c cross join lateral unnest(c.placements) p(surface)
 where c.visible and not c.draft and public.contact_value_valid(c.kind,c.value)
   and public.journey_text_eligible(c.label,true) and public.journey_text_eligible(c.description,false)
   and (c.kind<>'location' or public.journey_text_eligible(c.localized_value,true))
 union all
 select p.surface,s.label,'social',coalesce(s.platform,s.label),coalesce(s.display_name,s.label),
   s.translated_label,s.description,s.url,s.icon,s.position,s.featured,null::public.translation
 from public.social_links s cross join lateral unnest(s.placements) p(surface)
 where s.visible and not s.draft and public.contact_value_valid('social',s.url)
   and public.journey_text_eligible(s.translated_label,false) and public.journey_text_eligible(s.description,false)
 order by 10,2,1;
$$;
revoke all on function public.contact_presentation() from public,anon,authenticated,service_role;
grant execute on function public.contact_presentation() to anon,authenticated;

-- Conditional writes use the revision returned by the editor, with unchanged owner/AAL2 RLS.
create function public.bump_contact_revision()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
  new.revision:=old.revision+1;
  return new;
end;
$$;
revoke all on function public.bump_contact_revision() from public,anon,authenticated,service_role;
create trigger contact_channel_revision before update on public.contact_channels
 for each row execute function public.bump_contact_revision();
create trigger social_link_revision before update on public.social_links
 for each row execute function public.bump_contact_revision();