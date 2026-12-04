# nfsc-monorepo

Monorepo for NFSC web properties. Powered by [Turborepo](https://turbo.build/repo) and [pnpm](https://pnpm.io).

## Apps

- `apps/web` — TanStack Start site (`@nfsc/web`), the replacement for the legacy site
- `apps/studio` — Sanity Studio (`@nfsc/studio`), deployed to `*.sanity.studio`
- `packages/content` — shared Sanity schema types and GROQ queries (`@nfsc/content`)
- `apps/who-is-miles-guo` — legacy Next.js 15 site backed by Sanity CMS (production until cutover)

## Getting started

```sh
pnpm install
pnpm dev
```

## Stack

- [Next.js 15](https://nextjs.org/) with Turbopack
- [Sanity CMS](https://www.sanity.io/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [pnpm](https://pnpm.io/) + [Turborepo](https://turbo.build/repo)

## Commands

```sh
pnpm turbo build check-types test   # full verification
pnpm typegen                        # regenerate Sanity types (extract schema + typegen)
pnpm --filter @nfsc/web compare https://whoismilesguo.info <newBase>   # SEO comparison, exit 1 on unexpected diffs
```

## Deploying `apps/web` on Vercel

Create a new Vercel project with root directory `apps/web` and framework preset TanStack Start. `apps/web/vercel.json` sets the Ignored Build Step to `npx turbo-ignore`. Environment variables:

- `VITE_SANITY_PROJECT_ID`, `VITE_SANITY_DATASET`, `VITE_SANITY_API_VERSION` (public)
- `SANITY_API_TOKEN`, `SITE_URL`, `STUDIO_URL` (server only)

Full owner checklist (cutover order, data migration, rollback): [docs/superpowers/runbooks/2026-12-04-chunk3-cutover.md](docs/superpowers/runbooks/2026-12-04-chunk3-cutover.md).
