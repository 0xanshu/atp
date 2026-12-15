# `@atp/web`

Next.js 15 App Router web application for ATP Markets.

## Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4 (`src/styles/globals.css`), `next-themes`, `motion`
- **Auth & DB:** Better Auth (`src/server/better-auth/`) with PostgreSQL (`pg`)
- **Avatars:** Deterministic server-rendered SVGs via `novatars`

## Scripts

- `bun run dev` — start the Next.js dev server on port 3000
- `bun run lint` — run ESLint (`next lint`)
- `bun run typecheck` — run `tsc --noEmit`
- `bun run test` — run unit tests (`node --test`)
- `bun run build` — build production bundle
