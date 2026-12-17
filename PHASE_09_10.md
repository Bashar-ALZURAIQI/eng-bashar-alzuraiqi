# Phase 09.10 stabilization checkpoint

Status: in progress. The owner approved Phase 09.9 and authorized local testing and read-only hosted inspection. The approved baseline is 8700561b5680887a8655c555be06e1b9a8ec7b51. GitHub reported PRIVATE with default branch main. The two pre-existing untracked image files were excluded.

## Environment and inventory

- Hosted-connected development preview: http://127.0.0.1:5173. Authorized Supabase project: gtoehzylwcnarxfrozfp. Keep active QA out of this preview.
- Isolated Docker preview: http://127.0.0.1:4288. The existing harness enforces the local API at 127.0.0.1:26321. It uses local Inbucket for recovery tests. Start the preview with the existing local QA server script when available.
- Public routes in src/App.tsx: home, about, projects index and detail, achievements and contact, plus the not-found route. Content fallback lives in src/content. Public Supabase reads use a sessionless client. The owner workspace loads separately under /admin and uses its own client.
- Owner scope: overview, profile, project and project categories, credentials and achievement categories, gallery, background and categories, skills and categories, languages, Journey and categories, contact channels, social links, contact copy and purposes, authentication, recovery, MFA and security.
- Local ledger: 17 migrations, last 20261216001700. Catalog count: 18 public tables, one public view, 91 policies across public and Storage, 17 functions across public and portfolio_private, two public trigger entries and three buckets. The 17 files produced distinct LF-normalized SHA-256 digests. Files 008–012 use CRLF in the working tree. Migration 017 normalized SHA-256 is 64f4d049256c17bd7289dde24bdc690d1f1a2d162c412b24d13e96d1f2e4bd10. The fresh disposable-database replay remains pending.
- The previous 09.9 hosted read-only check confirmed 017 exactly once and 0 errors / 7 Security Advisor warnings. Those counts are historical for this checkpoint. Requery hosted metadata and Advisors before the final comparison. Supabase documents leaked-password screening as Pro and above.

## Executed checks and first correction

- TypeScript, ESLint with zero warnings and the production build passed at baseline and again after the lockfile correction. The largest emitted JS chunk was 342.00 kB (118.85 kB gzip) in both builds. These are build sizes only.
- The runtime dependency audit reported one affected package (ws). The compatible lockfile update from 8.18.3 to 8.23.3 passed npm ci and reduced the runtime audit to zero reported vulnerabilities. Full audit still reported 15 development dependency findings (2 critical, 7 high, 5 moderate, 1 low). Review each path and upgrade dependencies in compatible tested increments.
- Journey local API suite: 24 direct reads and 24 embedded reads per context (anonymous, non-owner, owner before AAL2). Owner AAL2 read/write and dynamic gallery checks passed. This suite does not substitute for the requested 105-case matrix.

## Resume

Finish the existing local Chromium and recovery regressions, find and rerun the 105-case Journey suite, then complete the module matrix, role and Storage verification, current hosted read-only comparison, responsive and accessibility matrices, performance measurements, corrections and final regression. Keep historical 09.9 evidence distinct from fresh 09.10 runs. Do not reset existing databases or apply hosted changes. Do not begin Phase 10.

## Additional local regression evidence

- The rollback-only Journey SQL suite passed 105/105 for anon and 105/105 for authenticated, including the original 24 cases in each role.
- The Contact Chromium smoke run passed REST privacy, URL validation, translation, duplicate detection, draft and placement behavior, AAL2, stale writes, browser CRUD and failed-save recovery. It exercised one language/theme/viewport combination.
- The constraints and background line-ending fingerprint suites passed in rolled-back transactions.
- The legacy access test expected whole-table SELECT even for column-restricted tables. The updated rollback-only test passed for anon and authenticated, including denial of raw profile email, exam scores and private notes, and availability of the intended public projections. No policy or migration was changed.

## Checkpoint continuation

- Hosted Security Advisor was reread during 09.10 on the authorized project: 0 errors and 7 warnings, with the same seven objects/findings as 09.9. The anonymous projection warning is 0028 and signed-in SECURITY DEFINER execution warnings are 0029. Leaked-password screening is unavailable on Free. The complete grants, severity and remediation register is pending.
- Local password recovery passed after releasing a conflicting preview on port 4288: local Inbucket message, verified PKCE session, mismatch and weak-password handling, old password rejection, prior refresh revocation, new login and reused-link rejection. No external email was sent.
- Chromium touch at 390px passed Arabic RTL gallery cover interaction, zoom, focus, description and the public modal.
- Skills and Languages Chromium regression passed 45 combinations on each of two routes (90 route checks), including multilingual validation, logo upload/replacement/removal, unauthorized upload denial, stale snapshots, private language fields, and failed-save recovery.

- A separate clean checkout passed npm ci, TypeScript, ESLint with zero warnings and the production build with Vite 7.3.8 and compatible tooling updates. The full audit after these updates still reported 12 development dependency findings (1 high, 9 moderate, 2 low, 0 critical). The production-only audit remained at zero. The updated lockfile was validated in the isolated checkout; both running preview processes were kept on their existing installations.

## Continuation from 516c85e

- Replayed 001–017 on a new local Supabase project with isolated ports and no hosted connection. Ledger contained 17 entries from 001 through 017. All 18 public tables had RLS enabled. The three bucket definitions matched the existing Docker database. Policy fingerprint matched across databases (2c3d078848854a5ecb217b8aad0a497b), as did the application function source/owner/ACL fingerprint after LF normalization (ffa73c12c99a56b2ae47b197650f7465).
- Constraints, restricted projection grants and line-ending fingerprints passed in the replay database. Journey initially depended on seeded categories. After moving those categories into rollback-only fixtures, the matrix passed 105/105 for each public role on the unseeded database. The documented fresh seed initially failed because whole-row JSON inserts supplied NULL to new required columns. Explicit seed column lists restored database defaults. Two seed executions preserved expected counts (6 projects, 5 credentials, 3 gallery records, 20 skills) and one approved contact channel. A third execution after deleting that seeded channel did not recreate it. The entire check rolled back. No migration changed.
- Fresh project regression passed search/filtering, validation, network interruption, duplicate/stale cases, draft retention, CRUD and 27 responsive combinations at the suite's widths. Background custom categories passed create, hide, rename, ordering, public suppression and FK restrictions. Journey passed CRUD, partial dates, stale writes, hidden references, upload/save recovery and 45 responsive combinations. Achievement API and Storage regression denied anonymous, non-owner, owner AAL1, recovery and recovery AAL2 writes, and verified rollback and stale-edit protection.
- The previous full dependency audit findings came from development paths: ESLint and its plugin kit, TypeScript ESLint and its minimatch dependency, and Tailwind/Sucrase/Glob/minimatch/brace-expansion. They affected lint and build tooling. Compatible ESLint, TypeScript ESLint, brace-expansion and Sucrase updates passed a clean install, TypeScript, ESLint with zero warnings, and Vite production build. The full and production-only npm audits both reported zero findings at the time of verification.

### Security Advisor register

The hosted dashboard's 09.10 baseline was 0 errors and 7 warnings. The function grant details below were observed in local catalogs and matched on replay. Every listed definer is owned by postgres with an empty search_path. PUBLIC and service_role have no EXECUTE grants on these endpoints. Application writes still require an active, bound and confirmed owner with a verified TOTP factor and AAL2.

| Advisor | Object | Exposure and residual risk | Verification and option |
| --- | --- | --- | --- |
| 0029 | owner_languages | Authenticated EXECUTE. Exposes full language records to the owner, including scores and notes. A gate regression could disclose those fields. | Public column-grant tests and AAL1/AAL2 browser regression passed. Evaluate a narrowly granted owner-only read interface before changing this RPC. |
| 0029 | write_capability | Authenticated EXECUTE. Raises insufficient privilege before dynamic SQL for sessions outside the owner gate. Relation and SQL identifier fragments are selected from fixed server-side choices. A gate or allowlist regression could expose writes. | Capability browser tests covered AAL2, stale writes, FK restrictions and private fields. Consider narrowly scoped functions if future changes introduce additional relations. |
| 0029 | write_journey | Authenticated EXECUTE. Privileged milestone and relationship changes remain owner-gated and row-locked. | Local API role tests denied anonymous, non-owner and owner AAL1. Owner AAL2 CRUD and stale snapshots passed. Keep the invoker/definer boundary regression-tested. |
| 0029 | write_journey_category | Authenticated EXECUTE. Privileged category operations have the same owner gate and use a locked prior-row comparison. | Category CRUD passed locally. Run a dedicated direct-RPC authorization matrix before changing grants. |
| 0028 | contact_presentation | Anonymous EXECUTE intentionally serves public contact values. A predicate regression could disclose private contact data. | Local REST tests checked visibility, placement and translation eligibility and raw-table denial. Retain reviewed projection or design a separately tested least-privilege projection. |
| 0029 | contact_presentation | Authenticated EXECUTE on the same public projection. Signed-in callers receive the same eligibility filtering. | Local REST and SQL access checks passed. No new authenticated data fields were granted. |
| auth_leaked_password_protection | Hosted Auth | Compromised password screening is unavailable on Free. Unique strong passwords and MFA reduce exposure. | Hosted settings were read-only. Enabling this control would require separate approval and an eligible plan. |

Storage policy evaluation requires the live owner session for writes across all three buckets, validates object paths by bucket, and enforces MIME and configured size limits. The images and downloads buckets serve intentionally public objects by direct URL. Hiding a record does not revoke such URLs. The private bucket stays private.

## Roadmap decision

The original Phase 10 Direct Editing plan is cancelled. The replacement Phase 10 is **Website Content & Text Management**, an administration module for currently fixed headings, introductions, subtitles, button labels, footer phrases and copyright text. It will reuse existing content management wherever appropriate. The replacement is implemented and verified locally in [PHASE_10.md](PHASE_10.md); Direct Editing remains cancelled and hosted migration 018 still requires separate explicit owner authorization. This is a roadmap decision only.

### Browser, accessibility and performance evidence

- The refreshed Profile harness uses the approved public column projection in place of the legacy wildcard read. It passed protected routing, translation, validation, save/cancel, upload failure cleanup, portrait replacement/restoration and public refresh. The initial wildcard failed as expected under the restricted grant.
- 360/360 responsive route checks passed across eight authenticated routes (Overview, Profile, Projects, Achievements, Background, Journey, Contact and Security). The checks verified EN/AR/TR, direction, Dark/Light/Midnight, no horizontal document overflow and authenticated content at 390, 768, 1366, 1440 and 1920 pixels. The earlier Skills and Languages evidence adds 90 route checks. These results cover the listed views, not every editor and dialog.
- 315/315 responsive route checks passed for public home, about, projects, one project detail, achievements, contact and not-found using the same matrix.
- Desktop axe runs at 1440 × 900 in all three themes found accessible-name mismatches on the home-brand and project cards and a light-theme contrast failure on cyan controls (3.40–3.48:1). Removed redundant link name overrides and introduced a foreground token for the accent background. The six retested public routes passed all 18 axe runs with zero reported violations under the selected WCAG 2–2.2 A/AA tags. Tab focus entered the page on each tested route. This does not establish WCAG conformance or complete the authenticated accessibility audit.
- Chromium on local Docker dev preview, English, reduced motion, 1440 × 900. Three sequential navigations per route waited for DOMContentLoaded and the first H1. Median before/after in ms: home 787/775, about 737/675, projects 730/608, achievements 720/635, contact 762/638, detail 833/595. These are lab observations on a shared machine, not causal improvements or field Core Web Vitals. The final build's largest chunk was 343.30 kB (119.60 kB gzip).
- A targeted Git scan over tracked files and history found no matches for the selected Supabase secret-key, GitHub token and private-key patterns. Only the example environment file is tracked. No corrective hosted migration was created.
- Local CLI Security Advisor ran against 127.0.0.1:26422 and returned no issues at warning level. The hosted dashboard remains the authority for the seven hosted findings. The scanners have different coverage and this result does not clear hosted warnings.

### Final-install verification

- Both previews were restarted from the same final npm ci installation. Port 4288 uses the isolated Docker API and port 5173 remains hosted-connected. Both returned HTTP 200. No synthetic CRUD ran on 5173.
- TypeScript, ESLint with zero warnings, the production build and full npm audit passed from the final installation. The configured build's largest emitted chunk was 341.99 kB (118.84 kB gzip). This configured build differs from the temporary fallback build recorded above.
- Exact Git LF bytes matched all 17 replayed migration files. The original migration files are unchanged. All four rollback SQL suites were rerun and passed against the isolated replay database.
- The final-install authenticated axe pass returned zero violations in 33 desktop runs across eleven routes and three themes. It covered Overview, Profile, Projects, Achievements, Gallery, Background, Skills, Languages, Journey, Contact and Security at the default English locale. Automated accessibility coverage does not include every interactive editor state or replace a manual screen-reader audit.
- Added 180 responsive checks at the five required widths across the Gallery list and create forms for Projects, Achievements and Gallery. All 180 passed. In total, 630 administrative route checks and 315 public route checks passed in the required device/language/theme matrix. Older Profile and Projects runs at the suite-specific widths are additional evidence and excluded from this total.
- Read-only database checks confirmed all six application definers use an empty search_path and deny service_role execution. Authenticated has schema USAGE for portfolio_private and no CREATE or site_owner SELECT privilege. Private documents require the owner policy. The language projection is SECURITY INVOKER. Storage tables expose SQL privileges subject to restrictive RLS, and local negative Storage tests confirmed denial.
- No GitHub Actions workflow is tracked in this repository and GitHub returned no workflow runs. Final verification used local commands and isolated tests.

### Acceptance checkpoint

- Final-install Contact Chromium also passed all 45 language/theme/viewport combinations for its cards, list and editor. Its REST privacy, validation, duplicate, placement, AAL2, stale update, CRUD and failed-save cases passed. This interface matrix is recorded separately from the route total.
- Final-install Gallery single entry and album CRUD, filter/sort/pagination, upload failure, ambiguous network retry, stale save/delete and shared-file protection passed. Achievement category tests passed live counts, translated validation, duplicates, network recovery, creation, discard warning, concurrent edits, renaming, ordering and assignment to credentials and albums.
- Final-install admin navigation medians in ms (three navigations, same Chromium dimensions and method): Overview 527, Projects 510, Achievements 494, Contact 513. Tab focus moved to a page element on all four. There is no equivalent before sample for admin or representative long-term performance dataset.
- The active preview sources were verified without printing environment values or keys: 4288 resolves to the isolated API and 5173 to the authorized Supabase reference. The replay containers were stopped without resetting either database. The redundant public branch of an authenticated matrix was stopped after all eight admin routes completed, because the separate public matrix already verified those routes. The two specifically identified synthetic debugger-run accounts were removed locally. Historical local fixtures and the original untracked image files were preserved.
- Readiness: **READY FOR PERSONAL ACCEPTANCE** on the verified scope. Open limitations are the seven documented hosted Advisor warnings, public Storage object URL behavior, no broad device/assistive-technology conformance claim, and incomplete interactive-state accessibility coverage across every editor or dialog. Severity assessment: no verified unresolved critical or high vulnerability in the audited application flows. The four owner RPC findings merit ongoing authorization regression because the consequences of a gate failure include private reads or writes. No hosted authorization is requested, no corrective migration is pending, and production publication is outside this checkpoint.
