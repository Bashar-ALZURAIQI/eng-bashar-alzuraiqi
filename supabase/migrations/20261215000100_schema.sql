create domain public.translation as jsonb check (
  jsonb_typeof(value) = 'object' and value ?& array['en','ar','tr']
  and jsonb_typeof(value->'en') = 'string' and jsonb_typeof(value->'ar') = 'string'
  and jsonb_typeof(value->'tr') = 'string'
);
create domain public.web_link as text check (value ~ '^https://[^/[:space:]]+');
create domain public.content_key as text check (length(trim(value)) > 0);

create table public.profile (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  id text primary key check (id = 'owner'), name text not null, "shortName" text not null,
  brand text not null, email text not null check (email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  "portraitUrl" text not null, location translation not null, role translation not null,
  tagline translation not null, about translation not null, "aboutExtended" translation not null,
  interests translation[]
);
alter table public.profile enable row level security;
revoke all on public.profile from public, anon, authenticated;

create table public.social_links (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  label text primary key check (label in ('GitHub','LinkedIn','X')), url web_link
);
alter table public.social_links enable row level security;
revoke all on public.social_links from public, anon, authenticated;

create table public.page_content (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  page content_key not null, key content_key not null, value translation not null, primary key(page,key)
);
alter table public.page_content enable row level security;
revoke all on public.page_content from public, anon, authenticated;

create table public.subjects (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  id content_key primary key, label translation not null
);
alter table public.subjects enable row level security;
revoke all on public.subjects from public, anon, authenticated;

create table public.spoken_languages (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  label content_key primary key, level translation not null
);
alter table public.spoken_languages enable row level security;
revoke all on public.spoken_languages from public, anon, authenticated;

create table public.background (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  section text check (section in ('education','experience','leadership','journey')),
  id content_key, period text not null, title translation not null, place translation not null,
  description translation not null, kind text check (kind in ('education','experience','activity')),
  image jsonb, primary key(section,id)
);
alter table public.background enable row level security;
revoke all on public.background from public, anon, authenticated;

create table public.skill_groups (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  id content_key primary key, label translation not null, icon text not null check (icon in ('code','cpu','brain','tool'))
);
alter table public.skill_groups enable row level security;
revoke all on public.skill_groups from public, anon, authenticated;

create table public.skills (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  group_id text references skill_groups on delete cascade, skill content_key, primary key(group_id,skill)
);
alter table public.skills enable row level security;
revoke all on public.skills from public, anon, authenticated;

create table public.project_categories (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  id content_key primary key, label translation not null
);
alter table public.project_categories enable row level security;
revoke all on public.project_categories from public, anon, authenticated;

create table public.projects (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  id content_key primary key, slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null references project_categories on delete restrict,
  title translation not null, summary translation not null, description translation not null,
  year text not null, image web_link not null, "imageAlt" web_link,
  problem translation, solution translation, contributions translation,
  "repoUrl" web_link, "demoUrl" web_link, featured boolean not null default false,
  "isDemo" boolean not null default true
);
alter table public.projects enable row level security;
revoke all on public.projects from public, anon, authenticated;

create table public.project_items (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  project_id text references projects on delete cascade,
  kind text check (kind in ('technologies','features','outcomes','screenshots','publicDocs')),
  label translation, link web_link, technology text, primary key(project_id,kind,position),
  check (case kind when 'technologies' then technology is not null
   when 'screenshots' then link is not null when 'publicDocs' then label is not null and link is not null
   else label is not null end)
);
alter table public.project_items enable row level security;
revoke all on public.project_items from public, anon, authenticated;

create table public.achievement_categories (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  id content_key primary key check (id <> 'all'), slug content_key unique not null,
  label translation not null, singular translation, icon text check (icon in ('certificate','trophy','research','images','flag','users','book','training'))
);
alter table public.achievement_categories enable row level security;
revoke all on public.achievement_categories from public, anon, authenticated;

create table public.achievements (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  id content_key primary key, kind text not null references achievement_categories on delete restrict,
  gallery boolean not null default false, title translation not null, description translation not null,
  issuer translation, year text, "issueDate" translation, duration translation, "credentialId" text,
  "credentialUrl" web_link, "verifyUrl" web_link, url web_link, "fileUrl" web_link,
  "allowDownload" boolean not null default false, "isDemo" boolean not null default true,
  location translation, event translation, people text[], roles translation[], image web_link,
  check ("fileUrl" is null or "allowDownload"),
  check (case when gallery then image is not null else issuer is not null and year is not null end)
);
alter table public.achievements enable row level security;
revoke all on public.achievements from public, anon, authenticated;

create table public.achievement_images (
  position integer not null default 0 check (position >= 0),
  visible boolean not null default false,
  achievement_id text references achievements on delete cascade, src web_link not null,
  caption translation, primary key(achievement_id,position)
);
alter table public.achievement_images enable row level security;
revoke all on public.achievement_images from public, anon, authenticated;
create index projects_category_idx on public.projects(category);
create index achievements_kind_idx on public.achievements(kind);

create schema portfolio_private;
revoke all on schema portfolio_private from public, anon, authenticated;
create table portfolio_private.documents (
  object_path text primary key check (object_path ~ '^credentials/[a-z0-9_-]+/[a-z0-9_-]+[.]pdf$'),
  achievement_id text not null references public.achievements on delete restrict
);
create index documents_parent_idx on portfolio_private.documents(achievement_id);
alter table portfolio_private.documents enable row level security;
revoke all on portfolio_private.documents from public, anon, authenticated;
