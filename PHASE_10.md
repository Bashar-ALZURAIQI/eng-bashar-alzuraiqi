# Phase 10 - Website Content & Text Management

Status: implemented and verified locally against isolated Docker Supabase. Hosted migration 018 has **not** been applied and requires separate explicit owner authorization. Hosted-connected preview 5173 was used only for read-only public-copy comparison and received no synthetic data or writes.

## Scope and replacement of Direct Editing

The original Direct Editing plan is cancelled. There is no inline editing, floating button, overlay, drag-and-drop builder, or separate CMS. The replacement is the owner-only administration route `/admin/website-texts`, which edits currently fixed public headings, introductions, labels, subtitles, button text, shared/footer phrases, and achievement page headings in English, Arabic, and Turkish. It reuses the existing `page_content` model, admin shell, capability editors, dialogs, language/theme providers, and form validation widgets.

Live previews:

- Isolated Docker preview: http://127.0.0.1:4288 (local API `http://127.0.0.1:26321`).
- Hosted-connected preview: http://127.0.0.1:5173 (project `gtoehzylwcnarxfrozfp`, kept read-only; no hosted migration or test data).

## Public routes and inventory

Inspected public routes in `src/App.tsx` and shared public components: `/`, `/about`, `/projects`, `/projects/:id`, `/achievements`, `/contact`, and the `*` not-found route, plus Navbar, Footer, HeroSocials, CircuitHeader, theme/language controls, and modal copy.

Already editable elsewhere and intentionally excluded from the new module:

- Profile fields and portrait: `/admin/profile` (`profile`).
- Project records, categories, links and media: `/admin/projects`.
- Credential and gallery records, achievement categories and gallery media: `/admin/achievements`.
- Background entries and categories: `/admin/background`.
- Skill groups, skills, logos, languages and language view: `/admin/skills` and `/admin/languages`.
- Journey milestones, categories and links: `/admin/journey`.
- Social links, contact channels, contact subjects and the 13 `page_content` rows with `page = 'contactCopy'`: `/admin/contact` (Content tab for `contactCopy`).

New editable website text registry: 119 managed entries in `src/content/websiteTextRegistry.ts`.

- 115 UI entries: site-wide 19 (navigation 6, appearance 5, mobile menu 2, not found 3, footer 3); home 26; about 18; projects 22; achievements page/modal 20; contact composer/page 10.
- 4 `achievementCopy` entries: `heading`, `intro`, `photos`, `photoIntro`.
- 6 new UI keys: `about.categories`, `about.all`, `about.featured`, `about.external`, `about.native`, `footer.copyright` (the last also replaces the previous hard-coded copyright render). They use public defaults until the owner saves them.
- 109 existing managed UI rows plus 4 existing `achievementCopy` rows are stored locally. The editor shows all 119 entries with Default/Customized, Required/Optional, visibility and draft/effective status where applicable.

Excluded rows and system text:

- 21 legacy unreferenced UI keys remain untouched in the database and owner-readable but are excluded from the new editor and hidden from the public projection: `achievements.awards`, `achievements.certificates`, `achievements.download`, `achievements.research`, `achievements.title`, `contact.copyHint`, `contact.invalid`, `contact.note`, `contact.required`, `contact.socials`, `contact.subtitle`, `hero.unavailable`, `home.demoNote`, `projects.ai`, `projects.gallery`, `projects.links`, `projects.outcomes`, `projects.repo`, `projects.title`, `skills.legend`, `timeline.present`.
- Dynamic data values (project/achievement/background/skill/language/journey/contact records, categories, counts, generated dates, emails, links, profile identity), form validation strings, auth/admin UI text, loading/error/retry states, ARIA labels and status messages that are implementation/system behavior rather than content copy stay in code.
- No field owned by Profile, Contact, Projects, Achievements, Background, Skills, Languages or Journey is duplicated.

## Editing rules and public behavior

- Required entries require non-empty trimmed EN, AR, and TR copy. Optional entries are either blank in all three languages (publicly omitted with no empty container or extra spacing) or complete in all three.
- Validation rejects angle brackets, disallowed braces/placeholders, control characters other than tab/newline/CR, and values over 600 characters. Allowed placeholders are `{name}` for `hero.open` and `{year}` plus `{name}` for `footer.copyright`. Public output is rendered as plain text; HTML is never accepted.
- `src/content/websiteTextRules.ts` shares eligibility rules between editor, registry validation, and database helper behavior. Manual translation only; no automatic translation or silent language replacement.
- Public `src/data/load.ts` reads `page_content` once per load, keeps only eligible managed entries, and falls back locally for missing, incomplete, invalid, hidden, or failed reads. A read failure does not break the public page; any missing/invalid stored value renders the default copy. `src/data/content.ts` merges only published values. Layout, routes, CTAs, animations, SEO metadata, themes and EN/AR/TR behavior are preserved.
- Editor supports search by value/label/key/section, page/section grouping, status/optional filters, active page/language highlighting, current vs default vs draft preview, per-text reset confirmation, save/cancel, unsaved-change `beforeunload` and cancel confirmation, failed-save draft retention, stale-write detection through snapshot filters and unique insert handling, and owner session plus MFA verification through existing access checks. Failed saves and conflicts keep the draft. Loading and read-failure retry states are present. Admin layout uses the full available width with responsive two-column desktop and single-column mobile layouts, existing admin components, RTL/LTR, and keyboard focus states.
- Admin access and writes rely on the existing live owner session plus AAL2 (TOTP) gate and RLS. The owner overview is updated with a Website texts count (119) and quick actions for Website texts and Contact; planned placeholders are removed.

## Storage and database changes

Storage reuses the existing `public.page_content` table; no new table, column, bucket, policy removal, or data rewrite was introduced. Migration filename: `supabase/migrations/20261216001800_website_text_management.sql`. Exact LF file is 11,770 bytes, 0 CR, 229 LF; SHA-256 `d187122c0a69e9952afaf217515b0dc435afd9036afc16cee687a21ab7491aa3`.

The migration adds:

- `public.website_text_spec(text,text)` and `public.website_text_eligible(text,text,jsonb)`: immutable `SECURITY INVOKER` helpers with `search_path=''`, allowlisting the 119 managed texts and enforcing translation completeness, plain-text safety, length, placeholders and optional semantics. Execute is granted to `anon`, `authenticated`, and `service_role`.
- `public.validate_website_copy()`: `SECURITY INVOKER` trigger function on `page_content` insert/update. It skips `contactCopy`, validates managed keys, explicitly preserves the 21 known legacy keys, and rejects arbitrary unknown keys or invalid copy. It is not executable by API roles.
- Two restrictive SELECT policies on `public.page_content`: `website_copy_public` for `anon` and `website_copy_member` for `authenticated`. Public/member callers see only eligible managed rows plus their existing `contactCopy` access; the existing owner/AAL2 policy still lets the owner read all rows, including legacy rows. Existing permissive policies are retained.
- No new `SECURITY DEFINER` function was added. No existing migration 001-017 was modified.

Local Docker evidence: migration 018 is recorded exactly once in `supabase_migrations.schema_migrations` (`20261216001800`, name `website_text_management`, statements MD5 `3b87ac92abf07945dbf740d26bedc2b3`). Local database has 18 public tables all with RLS enabled, 20 functions across `public` and `portfolio_private` (17 before plus 3 invoker functions), and 97 policy definitions across `public`, `portfolio_private`, and `storage.objects`. Function source fingerprints confirmed: `website_text_spec` `e1246077a3273679b98f0d5c832a717a`, `website_text_eligible` `3f72131ddedc444e97f15fa4b029a585`, `validate_website_copy` `71f064026470fcb47087af11f9ccbbd9`; all three are `not prosecdef` with `search_path=""`.

Before/after local integrity check compared ordered row fingerprints for all 18 application tables and found 0 data fingerprint differences. `page_content` remained 147 rows with fingerprint `147|b441583b23461c48c0f57e802fadc097`; 0 rows are hidden; 13 are `contactCopy`, 21 are preserved legacy rows, and 113 managed rows are eligible. Public/anon/non-owner/owner pre-AAL2 reads return 126 eligible rows (109 managed UI + 4 achievementCopy + 13 contactCopy). Owner AAL2 reads all 147. The 6 new keys have no stored row locally until the owner first saves them and therefore use fallback defaults.

## Verification executed

- `npm ci` from the lockfile completed with 0 vulnerabilities. `npm run typecheck`, `npm run lint` (0 warnings), `npm run build` (Vite 7.3.8; largest emitted chunk `publicPages` 346.37 kB, 120.50 kB gzip), and `npm audit --audit-level=low` all passed after the final code change.
- Local SQL rollback suites passed: `supabase/verification/20261216001800_website_text_management.sql`, `supabase/tests/website_text_management.sql`, existing `access.sql`, `constraints.sql`, `journey_link_eligibility.sql`, `baseline07.sql`, `phase08_status.sql`, `background_category_line_endings.sql`, and `supabase/verification/20261216001700_contact_management.sql`. The verification suite checks function source/security/grants, seed counts, restrictive policies, trigger presence and eligibility/validation behavior. The behavior suite rejects unsafe/incomplete/unknown writes, preserves legacy rows, and verifies anon/member projections. Cleanup after earlier unwrapped local fixture runs removed only synthetic `qa`/`hidden` fixtures; final local `page_content` remains 147 rows, users 3, owner bindings 0.
- Local API security matrix passed: anonymous, non-owner authenticated, and owner before AAL2 each read 126 eligible rows and were denied writes; owner AAL2 read all 147 rows and performed a valid guarded insert/update/delete; incomplete, HTML, unknown key and placeholder-violating writes were rejected with SQLSTATE 23514. No hosted write test was run.
- Local Chromium QA harness (`node .bolt/qa/phase10/run.cjs`) passed all checks: owner login/MFA, workspace 119 cards, overview count 119, read failure/retry, search/page/status/language filters, draft previews, required validation, failed-save recovery, save/reset/public update, footer new-key insert/placeholders/repeated token substitution/reset, optional hide/partial validation/reset, stale write/dirty cancel confirmation, keyboard Enter open and focus outline, public read-failure fallback, malicious stored-value fallback, and restoration of the 18 captured public snapshots to exact equality. Final output: `ALL PHASE 10 QA CHECKS PASSED`; `page_content` restored to `147|b441583b23461c48c0f57e802fadc097`, backup dropped.
- Public copy equivalence against the approved HEAD (`0131c66`): a temporary HEAD worktree was served read-only with the hosted public configuration and compared to the current app on hosted-connected preview 5173 across 18 route/language combinations (`/`, `/about`, `/projects`, `/achievements`, `/contact`, `/missing-route` x EN/AR/TR). Rendered text was identical in 18/18 snapshots. The local isolated baseline/restoration test also verified 18/18 identical before/after editing and cleanup. The temporary worktree was removed; hosted preview received no clicks that write and no synthetic data.
- Responsive matrix: 315/315 checks passed = 45 language/theme/width combinations (EN/AR/TR x dark/light/midnight x 390/768/1366/1440/1920) on each of 7 views: `/admin/website-texts`, `/`, `/about`, `/projects`, `/achievements`, `/contact`, and the not-found route. Checks covered direction, active theme/language layout, no horizontal document overflow, and authenticated content where applicable. Keyboard focus and labels were manually asserted in Chromium for search, cards, editor tabs, textarea and dialogs.
- Browser console/page errors were captured and remained 0 in the final harness run. No automated axe scan was rerun in this phase; prior public/admin axe evidence remains documented in `PHASE_09_10.md`, and this phase's accessibility coverage is keyboard/focus/labels/ARIA state checks, not a WCAG conformance claim.
- Screenshots saved locally under the ignored `.bolt/qa/phase10/` directory:
  - `admin-list-en-dark-1440.png`, `admin-list-en-light-1440.png`, `admin-list-en-midnight-1440.png`, `admin-list-ar-dark-1440.png`, `admin-list-ar-dark-390.png`
  - `admin-editor-en-dark-1440.png` (home required copy editing), `admin-editor-ar-dark-390.png` (about.story editor in Arabic mobile)
  - `public-home-before-en-1440.png`, `public-home-after-en-1440.png`, `public-footer-before-en-1440.png`, `public-footer-after-en-1440.png`
  - `public-home-ar-dark-1440.png`, `public-home-ar-dark-390.png`, `public-about-ar-dark-390.png`

## Hosted authorization boundary and proposed procedure

No hosted migration, RLS change, schema edit, or hosted synthetic data was performed. Migration 018 remains local-only until the owner gives separate explicit authorization.

After authorization: verify the exact personal Free project `gtoehzylwcnarxfrozfp`, confirm its ledger ends at `20261216001700` and has no `20261216001800` object, and confirm ledger/function/policy preconditions. Capture fresh ordered counts and fingerprints for the 18 application tables plus current owner/policies/grants. Normalize CRLF to LF and verify the reviewed file SHA-256 above; execute only that payload in one explicit transaction with a short lock timeout, run `supabase/verification/20261216001800_website_text_management.sql`, compare all 18 pre-existing table projections before/after (excluding 018-only additions), verify function security/ACL/RLS and public/owner read counts, then record 018 once, notify PostgREST, commit, and independently recheck metadata and read-only public/owner behavior. Do not write hosted fixtures; roll back on any mismatch and do not retry an ambiguous result.

## Remaining limits

- Hosted migration 018 is pending separate owner authorization; until then the hosted-connected preview keeps its existing schema and public fallback behavior.
- Copy edits apply to public pages on next page load; the editor does not live-push into already open tabs.
- There is no translation automation, rich-text/HTML formatting, image/media builder, revision history, or inline editing; HTML is intentionally rejected.
- Legacy unreferenced rows stay in the database for compatibility and are not editable in the new module.
- Automated accessibility coverage in this phase is keyboard/focus/label/ARIA and layout based, not a full screen-reader or WCAG audit.
- Public Storage URLs and other pre-existing platform limitations remain as documented in `PHASE_09_10.md`.
