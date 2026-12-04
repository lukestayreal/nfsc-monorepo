# who-is-miles-guo (WiMG)

Bilingual (English / 中文) site about Miles Guo, built around a timeline of events. Content lives in Sanity; the Studio is embedded in the app at `/studio`.

## Getting started

From the repo root:

```sh
pnpm install
cp apps/who-is-miles-guo/.env.example apps/who-is-miles-guo/.env.local  # then fill in values
pnpm dev
```

Open http://localhost:3000 (redirects to `/en`).

### Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project |
| `NEXT_PUBLIC_SANITY_DATASET` | Sanity dataset |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (RSS links; falls back to the request origin) |
| `SANITY_API_TOKEN` | Server-side token (needed to write comments) |
| `AUTH_SECRET` | NextAuth secret |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Google sign-in |
| `AUTH_TRUST_HOST` | Set to `true` for local `next start` (Vercel trusts its host automatically) |

## Structure

- `src/app/[locale]/` — localized routes (`en`, `zh`) via next-intl; translations in `messages/`
- `src/app/studio/` — embedded Sanity Studio
- `src/app/api/` — NextAuth handlers and the comment endpoint
- `src/app/feed.xml/` — RSS feed (`/feed.xml`, `/feed.xml?lang=zh`)
- `src/sanity/` — schema types, GROQ queries, client
- `src/constant.ts` — feature flags (comments, dark theme, unfinished UI)
- `src/middleware.ts` — NextAuth session + next-intl locale routing (must stay in `src/`)

## Scripts

- `pnpm dev` — dev server (Turbopack)
- `pnpm build` / `pnpm start`
- `pnpm lint`
- `pnpm typegen` — regenerate Sanity types into `src/sanity/types.ts`
