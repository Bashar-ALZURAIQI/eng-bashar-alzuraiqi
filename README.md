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

## Hero contact links

Configure public destinations in `src/content/profile.ts`. The hero reads each social entry's `profileUrl` first, then its `url`. Use the full HTTPS profile address for GitHub, LinkedIn or X. Platform homepages and missing destinations show a minus badge and a localized unavailable label.

GitHub uses the verified repository owner's profile. LinkedIn and X are pending. To enable email, replace the demo `email` with an owner-approved public address and set `emailVerified` to `true`. The hero uses a mailto link only for a verified, valid address.

Check the controls with Tab, dismiss tooltips with Escape, and verify the layout in English, Arabic and Turkish before publishing contact changes.
