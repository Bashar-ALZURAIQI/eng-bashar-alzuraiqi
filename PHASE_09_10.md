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
