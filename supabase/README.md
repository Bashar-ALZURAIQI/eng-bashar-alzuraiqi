# Portfolio database

The only hosted target is Bashar-ALZURAIQI / eng-bashar-alzuraiqi, project
`gtoehzylwcnarxfrozfp`, Frankfurt (eu-central-1), Free. Verify the owner and reference
again before remote work. There is no GitHub branching integration.

## Reproduction and tests

1. Start a dedicated local Supabase instance with unused ports. Confirm the local database host before running SQL.
2. On an empty local database apply migrations by filename, each in a transaction. The hosted Phase 07 baseline was applied through SQL Editor and reconciled in Phase 08. Never replay the baseline on that project or blindly push pending migrations.
3. Run seed.sql in a transaction twice. It uses stable keys with ON CONFLICT DO NOTHING. Repeating it preserves edits, but can restore deleted baseline rows. Never use it as ongoing synchronization. Expected counts are 147 page strings, 6 projects, 5 credentials, 3 photos, 4 skill groups and 20 skills.
4. Run each tests/*.sql inside BEGIN and ROLLBACK with stop-on-error enabled. The tests create temporary fixture rows in that transaction.
5. Test the Data API with the local anonymous key and separately with a signed-in non-owner test account on the **local** instance. Read each table. Verify INSERT, UPDATE and DELETE fail with 42501. Check that clients cannot upload, replace or delete known fixtures in any bucket. Verify the private fixture cannot be downloaded and the two public fixtures can. Keep all elevated fixture setup outside Vite.
6. For hosted reads configure the root .env.local from .env.example and restart Vite. Only the project URL and publishable key belong there. Confirm the project reference in network requests. Block a read and reload to check the error view. Unblock it and retry.

## Phase 07 history reconciliation

Before changing Auth, the hosted project had no schema_migrations table. The
read-only tests/baseline07.sql matched the isolated Phase 07 instance across
116 columns, 54 constraints, 20 indexes, 210 privilege checks, 16 policies and
three buckets. Both client roles lacked auto-RLS function execution and private
schema usage. This comparison is historical and will change with later migrations.

The CLI generated applied records locally with migration repair. After a
rollback-only rehearsal, SQL Editor recorded just those four metadata rows in
supabase_migrations.schema_migrations with RLS. No application DDL or seed was
replayed. The statement-array digests matched for versions 20261215000100,
20261215000200, 20261215000300 and 20261215000400 (53, 28, 2 and 2 statements).
Check the target and migration list before applying any subsequent migration.

## Owner account provisioning

Only the project administrator may create the single website account in
Authentication > Users. Choose a private administrative address independently
of the public contact email. Default SMTP only delivers to team addresses.
Verify access to that mailbox before confirming the address. Never record its
password, OTP, recovery URL or authenticator secret in this repository.

The hosted email provider requires 12 or more characters including lowercase,
uppercase, digits and symbols. Secure password change and secure email change
are enabled. Public signup, anonymous sign-in, manual linking, magic-link login,
email OTP login and social providers are disabled. The Free plan does not
include leaked-password checking. An Auth user alone has no admin permission.
Do not enable writes until the protected UUID and aal2 checks are in place.

## Data boundaries

```mermaid
erDiagram
  skill_groups ||--o{ skills : groups
  project_categories ||--o{ projects : classifies
  projects ||--o{ project_items : orders
  achievement_categories ||--o{ achievements : classifies
  achievements ||--o{ achievement_images : illustrates
  achievements ||--o{ documents : restricts
```

The single profile and social_links provide contact details. The bundled portrait stays in Vite.
page_content uses a page and key with an EN/AR/TR translation. subjects and spoken_languages
are ordered lists. background groups education, experience, activities, leadership and journey.
project_items stores ordered technologies, features, outcomes, screenshots and public documentation.
Photo records share achievements and set gallery. Keep isDemo true for placeholders.
The UI uses project slugs for routes. Keep stable database IDs for relationships.
Use position for ordering. Reassign children before deleting categories.

All 14 public tables require visible=true and SELECT access. Children also require
visible parents. There is no browser write policy. The non-exposed portfolio_private
schema holds document references only. Do not put restricted links in public fields.
The automatic RLS event trigger, when present, is not callable by either API role.

## Storage

- portfolio-images is public, up to 5 MiB per JPEG, PNG, WebP or AVIF.
- portfolio-downloads is public, up to 10 MiB per explicitly approved PDF.
- portfolio-private is private, up to 10 MiB per PDF, JPEG or PNG.

Use opaque lowercase IDs and generated filenames, for example projects/<id>/<file>.webp.
Private PDF references use credentials/<id>/<file>.pdf. Keep personal names and original
filenames out of object keys. Public objects remain directly accessible even when a row
is hidden. Never upload a restricted file to a public bucket. No original photos or
documents were uploaded. The original approved image references are unchanged.
