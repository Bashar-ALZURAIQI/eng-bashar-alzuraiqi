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

Visit `/about` to review the biography, background, four open skill groups and journey. Records and optional milestone images live in `src/content/about.ts`. Keep sample labels until the owner verifies the content. Localized headings and captions live in `src/content/ui.ts`.

The timeline measures each marker after layout changes. Scroll down to check that each card appears as the line reaches its marker, then scroll back to confirm revealed cards stay visible. With reduced motion enabled, all milestones are visible immediately. Check Arabic alignment and the four-, two- and one-column skill layouts when changing content.
