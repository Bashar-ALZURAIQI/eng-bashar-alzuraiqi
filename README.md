# ENG. Bashar Alzuraiqi

Independent engineering portfolio with English, Arabic (RTL), Turkish and three themes.

## Multilingual delivery (11.2)

Start with [Phase 11.2](PHASE_11_2.md) and the [hosting guide](DEPLOYMENT_GUIDE.md). Public routes use /en, /ar and /tr. Old links and / remain unindexed preference entry points. The admin routes do not use language prefixes. Use npm run build:static for the Render preview with the approved public data source and indexing off. Use npm run build for Node, Pages Functions and Vercel. Run npm run test:seo after each build. Never serve a primary indexable artifact on a backup host.

## Local development

Use Node.js and npm (verified with Node 24 and npm 11). From the project root run `npm ci`, then `npm run dev`. Open the local URL printed by Vite. No database setup is required.

## Supabase read mode

With both Vite settings empty, the site uses the original local content described below. For database mode copy `.env.example` to `.env.local`, fill both fields using the dedicated project's URL and publishable key, and restart Vite. The client reads public records at startup. A failed request shows a retry action. Local edits do not update the database.

See [database setup and security tests](supabase/README.md). Never place privileged credentials in Vite. Public reads remain sessionless. The dedicated owner client is loaded only under `/admin`.

## Owner sign-in and recovery

Use `/admin/login` directly. There is no public registration link. The public site never queries data through an owner session. Use `/admin/forgot-password` for recovery and open the newest email link in the same browser profile. If the verifier is missing, request a fresh link there. Do not share or capture the URL. A normal login cannot activate the reset form.

The approved local origin is `http://127.0.0.1:5173`. Start with `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort`. Do not substitute localhost or a different port during recovery.

After password sign-in, choose **Set up authenticator** and scan the QR in your authenticator app or enter the manual key privately. Enter the six-digit code. On later visits supply a fresh code. Never capture the setup screen. The owner overview at `/admin` links to `/admin/security`, where the current password is required. Password changes sign you out and retain TOTP. If a session is too old, sign out and authenticate again before changing the password.

If the authenticator is lost, follow the [manual owner recovery procedure](supabase/README.md#lost-authenticator). Password recovery does not remove MFA.

## Stack

React 18, TypeScript, Vite, React Router, Tailwind CSS, Framer Motion and Lucide. Routes live in `src/App.tsx`, content in `src/content`, and language and theme state in `src/providers`.

## Commands

- `npm run typecheck` checks application types.
- `npm run lint` runs ESLint.
- `npm run build` generates the production bundle in `dist/`.
- `npm run preview` serves the built bundle locally.

## Public contact links

In local mode edit `email` and `socials` in `src/content/profile.ts`. In database mode the hero, footer and contact page read `profile` and `social_links`. Use a full HTTPS profile URL or `null` for an unavailable account. Email links and the copy button use the same address.

## About page

Visit `/about` to review the biography, background, four skill cards and journey. Records and optional milestone images live in `src/content/about.ts`. Keep sample labels until the owner verifies the content. Localized headings and captions live in `src/content/ui.ts`.

The timeline measures each marker after layout changes. Scroll down to check that each card appears as the line reaches its marker, then scroll back to confirm revealed cards stay visible. With reduced motion enabled, all milestones are visible immediately. Check Arabic alignment and the four-, two- and one-column skill layouts when changing content.

## Projects

Edit the records in `src/content/projects.ts`. Keep IDs stable for detail links and supply English, Arabic and Turkish text. The first featured record matching the current category and search is highlighted. Other matches remain in the grid. Keep `isDemo` enabled for unverified examples.

Use HTTPS for `demoUrl` and `repoUrl`, including the owner and repository path for source links. The detail page combines `screenshots` and `imageAlt` into a gallery. Add localized `features` and `publicDocs` only when available. Everything in this client bundle is public to site visitors, so omit restricted documents and private links.

## Achievements

For the local fallback only, maintain records in `src/content/achievements.ts`. Each entry in `achievementCategories` has a unique stable ID, slug, EN/AR/TR label, optional singular label and icon key, and display order. The UI adds All automatically. Set each record's `kind` to its category ID. Change the label or order without changing IDs. Run `validateCategories` against the proposed categories and all credentials and photos before saving future edits. Reassign linked records or explicitly delete them before removing a category.

Keep unique record IDs and localized titles, issuers and descriptions. Leave `isDemo` enabled for samples. Credentials paginate six at a time. The All view previews three photos from `galleryPhotos`. View All Photos clears search and uses the photo category or the photos-only view when categories are mixed. Photo records support an optional event or organization in `issuer`, people, location, issue date, additional images and localized captions keyed by image URL. Never identify the owner in illustrative stock photos.

Use `image` for the cover and `additionalImages` for other views. The preview falls back to `year` when a localized `issueDate` is absent. Supply `duration` and `credentialId` only if approved for display.

Only include approved public destinations. Use `credentialUrl` for the credential, `verifyUrl` for verification and `url` for a document. Downloads need a PDF path in `fileUrl` and explicit `allowDownload: true`. Check the destination before adding it. Hiding a download button does not protect a file or URL included in the client bundle.

## Public copy and contact

Use the shared `.public-container` with an 83rem maximum including responsive padding. Keep the homepage hero and navbar on their dedicated layouts. `src/content/publicPages.ts` holds localized Achievements and Contact copy and subject IDs for future editing. Interface labels live in `src/content/ui.ts`. These are static data sources with no sign-in, editing controls or persistence.

Contact shortcuts select a subject and focus the message. Open Email Draft validates the fields and opens an encoded `mailto:` URI using the address in `src/content/profile.ts`. The visitor reviews and sends from their own mail client. The site does not send, store or confirm delivery. If no email handler is configured, copy the address instead.

### Owner overview (Phase 09.0)

After owner verification and MFA, use the sidebar or mobile menu to switch between Overview, Security and the public site. Escape closes the menu. Language and theme preferences follow the public site.

Refresh reads visible rows from Supabase. Gallery entries are counted separately from achievements. The preview follows display order because these tables have no creation timestamp. Demo entries retain their labels. Connection status reflects the last read. Recovery availability describes the existing recovery flow, not a live email delivery test. Profile editing is available from the sidebar and Quick actions. Project management is also available. Other editing controls remain disabled.

### Profile management (Phase 09.1)

Open `/admin/profile` after owner sign-in and MFA. Names are shared across languages. Edit each translation manually using the EN, AR and TR buttons. Interests and the short name are stored without adding a public section. The official logo keeps its original name.

Save changes updates only edited fields on the existing owner row. Cancel discards local edits. Visit website opens a fresh document that reads the saved profile. Reload already-open public tabs to refresh them.

Use JPEG, PNG, WebP or AVIF up to 5 MiB. Preview stays local until Save changes. The uploaded file is public, including embedded metadata. Remove sensitive metadata before uploading. Restore original selects the bundled portrait and takes effect on save. Replacement does not revoke old public URLs. Failed updates attempt cleanup only after explicit rejection and a fresh reference check. If the network fails mid-save, reload to verify the outcome before retrying.

Local QA uses the isolated Supabase stack at 127.0.0.1 port 26321 in development only. Production public reads remain sessionless over HTTPS.

### Project management (Phase 09.2)

Open `/admin/projects` after owner MFA. Search across translated titles, summaries and slugs. The list pages every eight matches. Manage categories edits labels and numeric positions. Reassign all linked projects before removing a category. The All filter is reserved.

Use `/admin/projects/new` or `/admin/projects/:id/edit`. The editor uses the stable record ID. Public links use the slug. Changing the slug breaks old links. Supply the title, summary and overview in all three languages. Complete translations of each optional text you include. Use only approved public HTTPS links. Documents are links with localized titles. No private documents or PDF uploads.

Choose a cover, optional second image and screenshots up to 5 MiB each. Save confirmation uploads selected images to public Storage. Replacing or deleting a project never revokes existing file URLs. Rejected writes attempt to clean only fresh uploads. Network uncertainty may leave an orphan. Reload to verify before retrying.

New projects become visible on confirmation. Existing visibility flags are preserved. Lower positions sort first with ID as tie-breaker. The homepage shows the first three featured projects. Reload open public tabs after saving. A stale project must be reopened before retrying.

## Achievements and certificates

Use /admin/achievements after owner MFA. The list excludes gallery entries and pages every eight matches. Add via /admin/achievements/new or edit via /admin/achievements/:id/edit. Use the Categories tab to manage classifications. Use Photo gallery for single photos and albums.

Supply title, issuer and description in English, Arabic and Turkish, then choose a category, year and display order. Complete all translations for each optional caption, date or duration you start. Keep test entries marked Demo. Saving a new record makes it visible. Credential IDs and all public links are visible to visitors. A verification link alone does not verify a credential.

The first image is the cover. Images are public, including after removal from the record. Use JPEG, PNG, WebP or AVIF up to 5 MiB each. Selecting a PDF (10 MiB maximum) resets public consent. A private upload replaces the first private attachment. To publish the selected file, explicitly enable public download and confirm. Disabling downloads clears the public PDF reference on save. If offered, request permanent removal of the managed, unshared PDF before saving. Removing links and deleting records do not otherwise erase Storage objects. External links, screenshots, cached copies and prior downloads can persist.

Use the preview link to open the public modal. Refresh already open pages after saving. After an uncertain response, verify the list in another tab before retrying. Reload stale records before editing again.

### Achievement categories (Phase 09.4)

After owner MFA open /admin/achievements/categories. Search by label, ID or slug. Counts include hidden records and distinguish credentials from gallery entries. Add a category with manual EN, AR and TR labels, a unique lowercase hyphenated slug, and a nonnegative position. The stable ID is generated once. ID and slug stay fixed. Optionally choose an icon and supply all three singular labels for cards. If omitted, cards use the category names.

Smaller positions appear first, with stable ID breaking ties. Empty categories remain assignable. Only categories with visible content appear as public filters. Reload already-open tabs after saving. Review links before removal. Move all linked records to a visible destination only if the entire group should move. This includes hidden records and photos. Review the result and separately confirm deletion of the empty category. For individual achievements, edit their category instead.

The database enforces unique IDs and slugs and blocks deletion of linked categories. The editor checks normalized labels per language before submission. Avoid concurrent category creation with the same names. On a conflict, keep the draft open and check current values in another tab before reloading. Large transfers are subject to API row and request size limits.

### Photo gallery (Phase 09.5)

Open /admin/achievements/gallery after owner MFA. Each entry represents a single photo or an album. Overview counts visible entries. The gallery list reports both records and photos. Add entries at /admin/achievements/gallery/new. Use Edit to change an existing record. All categories come from achievement_categories.

Provide a title in EN, AR and TR, choose a category and at least one image, and set the order. Optional descriptions, events, institutions, dates, locations, roles, captions and alternative text need all three translations when supplied. Names are shared across languages. The first image is the cover. Set cover moves a photo to the front. Reordering also changes the cover when position zero changes. Select JPEG, PNG, WebP or AVIF files up to 5 MiB each.

New entries start hidden and marked Demo. Keep samples marked Demo. Preview selections locally before saving. Saving new files requires explicit consent to PUBLIC Storage even for hidden entries. Never select confidential images or photos of others without permission. Decline confirmation to keep selections local. This is not a private draft store. Hiding removes the record from public queries but anyone with an existing media URL may still access it. Removing images or deleting an entry leaves stored files untouched. Downloads and caches cannot be recalled.

If a save is uncertain, leave the editor open and check the list in a new tab before retrying. Reload stale records before editing. If an upload response was lost, reconcile unreferenced objects in Storage separately. Never delete a shared object. Use View public to check a published entry, or Preview to inspect a hidden one.

#### Phase 09.5 verification

TypeScript, ESLint and the production build passed. Chromium touch testing at 390 × 740 opened a gallery photo, used zoom and closed the dialog without page-wide horizontal overflow. Three independent local recovery runs used disposable users and Mailpit. Every run accepted a new password and authenticated with it. The test removed the temporary owner bindings and users.

The local gallery column and invoker function are present. Local catalog checks confirmed anonymous execution is denied, authenticated execution is granted and gallery and Storage tables have RLS enabled. The manually applied local DDL is present even though its version is absent from the local migration ledger. Do not rerun the SQL to repair the ledger.

Open the public gallery at /achievements and the owner editor at /admin/achievements/gallery. After MFA, test a hidden Demo album with non-sensitive photos. Reorder the photos, set a cover, save and reopen. Check visibility and counts with a separate signed-out browser. Use the local test instance for changes. The hosted migration is applied and verified. The standard preview on port 5173 uses the approved hosted project. See [hosted database verification](supabase/README.md#phase-095-hosted-verification) for the migration and security evidence.

### Background management (Phase 09.6)

Open /admin/background after owner MFA. Manage education, professional experience, leadership and volunteering separately. Enter titles and organizations in EN, AR and TR. Dates use YYYY or YYYY-MM. Leave optional groups blank when unavailable. New entries start hidden and marked Demo. Review visibility before saving. Only use public logos up to 5 MiB. Hiding an entry does not revoke its logo URL.

Check /about and the first visible highlights on / after refresh. Legacy activities remain under leadership. My Journey is separate. On a conflict or uncertain response, keep the editor open and check the current record in a second tab before retrying. Port 5173 uses the hosted project. Run automated writes only against isolated local Supabase.

### Website content and text management (Phase 10)

Direct Editing is cancelled. There is no inline editing, floating control, overlay, drag-and-drop builder, or separate CMS. Open `/admin/website-texts` after owner MFA to edit the 119 currently fixed public website texts in English, Arabic and Turkish: navigation, theme/language controls, mobile menu, not found page, footer/copyright, home, about, project, achievements and contact headings, introductions, subtitles, labels, button copy and achievement page headings. The separate Contact page copy (`contactCopy`) remains in `/admin/contact` Content tab, and profile, project, achievement, background, skill, language, journey and contact records keep their existing editors.

Search by text, label, key or section and filter by page, status or optional texts. Required entries need all three languages. Optional entries are either blank in all three languages to hide them without empty containers, or complete in all three. HTML, disallowed braces/control characters and text over 600 characters are rejected. Only `{name}` for `hero.open` and `{year}`/`{name}` for `footer.copyright` are allowed placeholders; public output is plain text. Manual translation only. Preview the unsaved draft, save, cancel with discard protection, or reset a text to its built-in default with confirmation. Failed saves and concurrent edits keep the draft; reload stale records before retrying. Copy changes appear on the public site after reload.

Public pages read the same `page_content` table once per load, use only eligible managed values, and fall back safely to built-in defaults when a value is missing, invalid, hidden or a read fails. The six new keys use defaults until saved. Twenty-one legacy unreferenced keys remain untouched in the database but are excluded from the editor and public projection.

Local-only migration `20261216001800_website_text_management.sql` adds two allowlisted invoker helpers, an invoker write-validation trigger and two restrictive SELECT policies. Existing tables, data, Storage policies and owner/AAL2 rules are preserved; no SECURITY DEFINER function was added. **Hosted migration is not authorized by this phase.** Keep http://127.0.0.1:4288 on isolated local Supabase for writes and tests; http://127.0.0.1:5173 stays hosted-connected and read-only. See [PHASE_10.md](PHASE_10.md) and [database procedure](supabase/README.md#phase-10---website-content-and-text-management-local-verification-only).
