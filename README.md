<p align="center">
  <a href="https://eng.bashar-alzuraiqi.com/"><img src="public/brand.svg" width="88" alt="Bashar Alzuraiqi microchip logo"></a>
</p>

<h1 align="center">ENG. Bashar Alzuraiqi</h1>

<p align="center">
  <strong>Multilingual engineering portfolio and content management system</strong><br>
  <a href="https://eng.bashar-alzuraiqi.com/"><strong>Live website</strong></a> &nbsp;·&nbsp;
  <a href="https://eng.bashar-alzuraiqi.com/en">English</a> &nbsp;·&nbsp;
  <a href="https://eng.bashar-alzuraiqi.com/ar" lang="ar">العربية</a> &nbsp;·&nbsp;
  <a href="https://eng.bashar-alzuraiqi.com/tr" lang="tr">Türkçe</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-087EA4?style=flat" alt="React 18">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/Vite-7-6750A4?style=flat" alt="Vite 7">
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-087990?style=flat" alt="Tailwind CSS 3">
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-167652?style=flat" alt="Supabase and PostgreSQL">
  <img src="https://img.shields.io/badge/Render-Static_Site-42516C?style=flat" alt="Render Static Site">
</p>

## Project overview

Bashar Alzuraiqi is a Computer Engineering student and software developer working on intelligent systems and computer vision. This repository contains his public portfolio and the owner workspace used to publish it in English, Arabic and Turkish.

The site combines static HTML with live public data. Visitors can read an introduction and follow links while React loads. For individual projects, the app checks publication status before displaying the full record.

## Key features

- **[Projects](https://eng.bashar-alzuraiqi.com/en/projects)** — Search by title, filter by category and open a dedicated page with screenshots, technologies and available project links.
- **[Background](https://eng.bashar-alzuraiqi.com/en/about)** — Follow the education and experience timeline, browse technical skills and read milestones in the selected language.
- **[Achievements](https://eng.bashar-alzuraiqi.com/en/achievements)** — Browse credentials, verification links and photo albums with localized captions. PDF downloads require explicit approval.
- **Reading preferences** — Switch between Light, Dark and Midnight themes. Arabic uses right-to-left layouts. The timeline respects reduced motion.
- **Contact** — The form opens a draft in the visitor’s email app. The visitor controls sending. The site does not store the message or confirm delivery.

## Website screenshots & visual showcase

[![English homepage with the original microchip logo, project links and portrait](https://eng.bashar-alzuraiqi.com/assets/share-a5009023c651e42a73f7.jpg)](https://eng.bashar-alzuraiqi.com/en/projects/eng-bashar-alzuraiqi)

*The English homepage in Dark mode. Select the image to read about the portfolio itself.*

| [SmartResidence HUB](https://eng.bashar-alzuraiqi.com/en/projects/smart-residence-hub) | [Engineering Education Platform](https://eng.bashar-alzuraiqi.com/en/projects/engineering-education-platform) |
| --- | --- |
| ![SmartResidence HUB project cover](https://eng.bashar-alzuraiqi.com/assets/share-697dbec7ee9325ba4fc7.jpg) | ![Education platform architecture diagram](https://eng.bashar-alzuraiqi.com/assets/share-5c944a4bd43aeb3191cb.jpg) |

## Technology stack

| Layer | Tools |
| --- | --- |
| Interface | React 18, TypeScript, React Router |
| Styling and motion | Tailwind CSS, Framer Motion, Lucide |
| Content and access | Supabase PostgreSQL, Auth, Storage and Row Level Security (RLS) |
| Build and images | Node.js 24, npm, Vite, Sharp |
| Quality and delivery | ESLint, TypeScript compiler, Node.js test runner, Render Static Site |

## System architecture

| Stage | What happens |
| --- | --- |
| Build | Vite bundles the app. The static generator reads eligible public content and writes localized HTML, metadata, project covers and the sitemap to `dist/`. |
| First visit | Render serves the HTML and assets. Core pages include navigation and approved introductory text. Project detail pages offer a link back to the catalog and guidance when JavaScript is disabled. |
| Browser | React loads current content through a sessionless Supabase client. A failed optional request affects its section. When project visibility cannot be verified, the app withholds the details and offers a retry. |
| Owner edit | A separate authenticated client handles edits and uploads. Database and Storage policies enforce access. A fresh public page load reads saved changes. |

**Two publication timelines matter.** A database update can change what React displays on reload. Static metadata, share images and the sitemap reflect the last deployment. Rebuild after changing publication status, slugs or covers.

## Project structure

```text
src/
  main.tsx           Public startup and admin entry selection
  App.tsx            Localized public routes
  pages/             Page components
  components/        Shared interface elements
  sections/          Homepage sections
  providers/         Language and theme preferences
  content/           Translations, defaults and local examples
  data/              Public reads and content assembly
  admin/             Owner workspace and authentication
  forms/             Shared editor validation
  seo/               Metadata, routing and sitemap logic
public/              Original branding, icons and default share image
supabase/            SQL migrations, verification queries and tests
build-static.mjs     Render build entry point
static-head.mjs      Static HTML and metadata generation
project-images.ts    Image processing for the build
```

## Local development & getting started

Use **Node.js 24 and npm 11**. A fresh clone can run the public interface with bundled examples and no database connection.

```sh
git clone https://github.com/Bashar-ALZURAIQI/eng-bashar-alzuraiqi.git
cd eng-bashar-alzuraiqi
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open [the local English homepage](http://127.0.0.1:5173/en). Try `/ar` and `/tr` in the same browser. Keep the exact local origin for authorized recovery testing.

## Environment configuration

For connected development, copy [`.env.example`](.env.example) to `.env.local`, set the two Supabase values together and restart Vite. Leave both blank for local examples in development mode.

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL for public reads. The development client also supports the isolated local instance documented in the database guide. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser-safe publishable key for that project. |
| `VITE_SITE_URL` | HTTPS origin used for canonical and sharing URLs. Production uses `https://eng.bashar-alzuraiqi.com`. |
| `SEO_INDEXING` | Keep `off` for development and previews. The official Render build uses `on` with the explicit domain flag. |

Vite exposes `VITE_*` values to browsers. Keep private keys, passwords and privileged credentials out of those variables and out of Git. Static generation requires the approved public source. A fresh clone only needs the development server for the example content.

## Content management system

The owner workspace at `/admin` manages the profile, projects, achievements, albums, background, skills, languages, journey, contact information and interface text. Its overview reports visible content. Gallery entries and achievements have separate counts.

<details>
<summary><strong>Editing and publication rules</strong></summary>

- Supply required translations in all three languages. Complete optional translation groups together or leave them blank. The website text editor supports preview, validation and restoring defaults.
- Edit profile details, contact subjects and website labels in their respective editors. The contact form, hero and footer share the published contact settings. For bundled examples, start with [the local profile](src/content/profile.ts).
- Keep record IDs stable. Public project URLs use slugs, so changing a slug breaks existing links. Use public HTTPS destinations for repositories, demos and documents.
- The homepage shows up to three featured projects in display order. On the project list, the first featured result that matches the search and category receives the prominent position.
- Reassign linked records, including hidden entries, before removing a category. Keep credential and gallery records separate. The first photo is the album cover.
- For profile and gallery images, use JPEG, PNG, WebP or AVIF up to 5 MiB per file. Remove sensitive metadata before uploading. Provide translated captions and alternative text for gallery images.
- Review visibility, media permissions and embedded image metadata before saving. A hidden record may still reference a publicly accessible file. Only approve downloads for documents intended for public distribution.
- If a save times out, check the record in another tab before retrying. Reload stale records before editing again. Replacing a file does not automatically revoke previously shared URLs.

</details>

## Security & authentication

Public pages use a client without a persisted session. The owner signs in through `/admin/login`. Privileged operations require server-verified ownership and a second factor (TOTP at AAL2). PostgreSQL RLS and Storage policies enforce these checks independently of the interface.

For password recovery, start at `/admin/forgot-password` and open the newest email link on the same device, browser and profile that initiated the request. PKCE needs the local verifier. Recovery does not remove MFA. See the [owner recovery procedure](supabase/README.md#lost-authenticator) if the authenticator is unavailable.

## SEO & multilingual architecture

Each public route has an English, Arabic and Turkish URL. The root serves as a language entry point with an English sharing preview. It stays out of the index, as do administrative, recovery and error pages.

The static build generates canonical URLs, reciprocal `hreflang` links with `x-default`, JSON-LD, Open Graph and Twitter Cards. Eligible projects use their own cover when available. The [sitemap](https://eng.bashar-alzuraiqi.com/sitemap.xml) lists localized public routes. See the live [robots.txt](https://eng.bashar-alzuraiqi.com/robots.txt) for crawler guidance.

## Testing & quality assurance

Run these checks from the repository root. The SEO tests read build output, so build first.

```sh
npm run typecheck
npm run lint
npm run build
npm run test:seo
```

Use `npm run preview` to serve the bundle locally. Full production-mode content requires a configured public connection. Use `npm run dev` for bundled examples.

- Check the three languages, Arabic alignment, theme switches and mobile navigation.
- Test direct project links, blocked data requests, retry and the no-JavaScript view. Compare initial HTML with the rendered page.
- Run write, upload and recovery tests only in an isolated environment. Follow the [database test guide](supabase/README.md) before running [SQL checks](supabase/tests/).

## Production deployment

The official site runs on **Render Static Site** from `main`. Deployments are manual and Auto Deploy is off. Render publishes `dist/` using the following build command.

```sh
npm ci --include=dev && npm run build:static -- --official-domain
```

For an authorized static preview, use `npm run build:static` with indexing off and the approved public source. Keep preview artifacts separate from the indexable production build.

After deployment, verify the deployed commit, localized URLs, share images and sitemap. Check the README image links when replacing a project cover because generated filenames can change. Before rolling back, confirm the previous build does not expose withdrawn content. Public files and third-party caches may outlive a publication change.

## Technical documentation

| Topic | Reference |
| --- | --- |
| Database, Storage, owner access and transactions | [Supabase guide](supabase/README.md) |
| Editing rules and translation validation | [Website text management](PHASE_10.md) · [Project conventions](AGENTS.md) |
| Hosting, routing and alternative adapters | [Deployment guide](DEPLOYMENT_GUIDE.md) · [Domain checklist](DOMAIN_LAUNCH_CHECKLIST.md) |
| Search and language routing | [SEO readiness](SEO_READINESS.md) · [Multilingual architecture](PHASE_11_2.md) |
| Operations | [Security checklist](SECURITY_CHECKLIST.md) · [Backup and recovery](BACKUP_AND_RECOVERY.md) |

Some guides retain pre-launch instructions and historical test results. The production section above describes the active Render configuration.

## Author & professional links

**Bashar Alzuraiqi · بشار الزريقي**<br>
Computer Engineering student · Software development, AI and computer vision

[Portfolio](https://eng.bashar-alzuraiqi.com/) · [GitHub](https://github.com/Bashar-ALZURAIQI) · [LinkedIn](https://www.linkedin.com/in/bashar-alzuraiqi/)
