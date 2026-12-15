# ENG. Bashar Alzuraiqi

Independent engineering portfolio with English, Arabic (RTL), Turkish and three themes.

## Local development

Use Node.js and npm (verified with Node 24 and npm 11). From the project root run `npm ci`, then `npm run dev`. Open the local URL printed by Vite. No database setup is required.

## Stack

React 18, TypeScript, Vite, React Router, Tailwind CSS, Framer Motion and Lucide. Routes live in `src/App.tsx`, content in `src/content`, and language and theme state in `src/providers`.

## Commands

- `npm run typecheck` checks application types.
- `npm run lint` runs ESLint.
- `npm run build` generates the production bundle in `dist/`.
- `npm run preview` serves the built bundle locally.

## Public contact links

Edit `email` and the `socials` entries in `src/content/profile.ts`. The hero, footer and contact page share these values. Use a full HTTPS profile URL or `null` for an unavailable account. Email links and the copy button use the same address.

## About page

Visit `/about` to review the biography, background, four skill cards and journey. Records and optional milestone images live in `src/content/about.ts`. Keep sample labels until the owner verifies the content. Localized headings and captions live in `src/content/ui.ts`.

The timeline measures each marker after layout changes. Scroll down to check that each card appears as the line reaches its marker, then scroll back to confirm revealed cards stay visible. With reduced motion enabled, all milestones are visible immediately. Check Arabic alignment and the four-, two- and one-column skill layouts when changing content.

## Projects

Edit the records in `src/content/projects.ts`. Keep IDs stable for detail links and supply English, Arabic and Turkish text. The first featured record matching the current category and search is highlighted. Other matches remain in the grid. Keep `isDemo` enabled for unverified examples.

Use HTTPS for `demoUrl` and `repoUrl`, including the owner and repository path for source links. The detail page combines `screenshots` and `imageAlt` into a gallery. Add localized `features` and `publicDocs` only when available. Everything in this client bundle is public to site visitors, so omit restricted documents and private links.

## Achievements

Maintain the gallery in `src/content/achievements.ts`. Keep unique IDs and localized titles, issuers and descriptions. Leave `isDemo` enabled for sample records. Categories and counts come from the records. The gallery shows six results per page.

Use `image` for the cover and `additionalImages` for other views. The preview falls back to `year` when a localized `issueDate` is absent. Supply `duration` and `credentialId` only if approved for display.

Only include approved public destinations. Use `credentialUrl` for the credential, `verifyUrl` for verification and `url` for a document. Downloads need a PDF path in `fileUrl` and explicit `allowDownload: true`. Check the destination before adding it. Hiding a download button does not protect a file or URL included in the client bundle.
