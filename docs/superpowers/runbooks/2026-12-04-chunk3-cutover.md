# Chunk 3 cutover runbook (owner-only)

Switches production from the legacy Next.js app (`apps/who-is-miles-guo`, Vercel project `nfsc-monorepo-who-is-miles-guo`) to the new TanStack Start app (`apps/web`), and moves the Studio to Sanity 6 (`apps/studio`). Nothing here has been executed by the migration branch. Every step needs the owner's Vercel / Sanity credentials.

## Safe order

1. Tolerant GROQ queries merged (done in this branch: queries accept both `_key` and `language`).
2. Preview deploy + `compare` run (below), expect exit 0.
3. Switch the production domain to the new Vercel project.
4. Migrate data (`_key` -> `language`) after backup and rehearsal on a copy.
5. `sanity deploy` the new Studio.
6. Point the old `/studio` route at `STUDIO_URL`.

**Status 2026-12-04: steps 1–6 done.** Compare exited 0; both domains moved to `whoismilesguo-web` (Cloudflare DNS unchanged); backups in `~/Projects/nfsc-backups/`; rehearsal on `production-copy` (created by import, since the free plan has no `dataset copy`); `production` migrated with `apps/studio/migrations/migrateToLanguageField` (25 documents, 50 items); Studio at https://whoismilesguo.sanity.studio, `STUDIO_URL` set. The old Studio must no longer be used. Remaining: the "Afterwards" section.

Editors must NOT use the new Studio on the `production` dataset before step 4. Studio 6 writes the new `language`-field format with random `_key`s; use a dataset copy for any trial.

## 1. New Vercel project

The old `nfsc-web` project was deleted, so create a fresh one (e.g. `whoismilesguo-web`):

- Root directory `apps/web`, framework preset TanStack Start (`apps/web/vercel.json` sets Ignored Build Step to `npx turbo-ignore`).
- Environment variables:
  - `VITE_SANITY_PROJECT_ID=qspqk0tl`
  - `VITE_SANITY_DATASET=production`
  - `VITE_SANITY_API_VERSION=2025-02-19`
  - `SANITY_API_TOKEN` (optional, server-only)
  - `SITE_URL=https://www.whoismilesguo.info` (server-only; the apex 308-redirects to www)
  - `VITE_SITE_URL` (public, baked in at build time; used for `og:url` and share images): Production `https://www.whoismilesguo.info`; Preview the project's stable branch preview domain (not the per-deployment URL)
  - `STUDIO_URL` (server-only; set after step 3 below)
- Enable Web Analytics and Speed Insights.
- Do not attach `whoismilesguo.info` yet.
- Share-preview crawlers: if Vercel Firewall, Bot Protection or Attack Challenge Mode is ever enabled, allow these user agents or link previews break: `facebookexternalhit` (Threads, Facebook), `Twitterbot`, `TelegramBot`, `WhatsApp`, and WeChat's fetcher. While preview deployments sit behind Deployment Protection, outside crawlers cannot reach them, so do the platform preview checks right after cutover instead.

## 2. Preview comparison

Against the new project's preview URL:

```sh
pnpm --filter @nfsc/web compare https://whoismilesguo.info https://<preview-url>
```

Expect exit code 0 (known, intentional differences are listed in `apps/web/scripts/compare-sites.ts`).

## 3. Studio

```sh
cp apps/studio/.env.example apps/studio/.env
pnpm --filter @nfsc/studio exec sanity deploy
```

Choose a hostname (`*.sanity.studio`), then set `STUDIO_URL` on the new web project and redeploy. Do not let editors write to `production` from it yet (see order above); deploy it only for the dataset-copy rehearsal until step 4 is done.

## 4. Data migration (`_key` -> `language`)

`sanity-plugin-internationalized-array` v6 and `@sanity/document-internationalization` v7 store the language id in a `language` field. Production items still have `_key: "en"|"zh"` and `language: null` (see `.superpowers/sdd/2026-12-03-tanstack-frontend-split/task-3-report.md`, "Plugin migration notes"). The new queries read both forms, so old and new data render identically.

1. Backup: `pnpm --filter @nfsc/studio exec sanity dataset export production ./production-backup.tar.gz`
2. Rehearse on a copy: `pnpm --filter @nfsc/studio exec sanity dataset copy production production-copy`
3. Run the plugins' migration (`migrateToLanguageField` or equivalent, via `sanity migration run`) for `category` titles and `translation.metadata` against the copy (types: `['category', 'translation.metadata']`).
4. Verify both the old site and the new site against the copy (point a preview deploy's `VITE_SANITY_DATASET` at `production-copy`): category names and translation links render in en and zh.
5. Repeat the migration on `production` once the copy is verified.

## Rollback

Switch `whoismilesguo.info` back to the `nfsc-monorepo-who-is-miles-guo` project. If the data migration already ran, the old site's queries read `_key` and will not see migrated items: restore from the step 4 backup, or keep the old app on a branch with the tolerant GROQ.

## Afterwards

Once stable, delete `apps/who-is-miles-guo` (and its Vercel project).

**Code side done (2026-12-04):** `apps/who-is-miles-guo` and its workspace, turbo and CI references are deleted, and the GROQ queries in `packages/content` read only `language` again (the `_key` fallback is gone). The legacy app stays in git history (last on `main` at `48db893`); a rollback now means restoring it from there. Still the owner's call: delete the Vercel project `nfsc-monorepo-who-is-miles-guo` and the Sanity dataset `production-copy`.
