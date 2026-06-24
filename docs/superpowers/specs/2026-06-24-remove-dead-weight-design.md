# Chunk 1: Remove Dead Weight

**Date:** 2026-06-24
**Status:** Approved

## Goal

Strip the monorepo down to exactly what it is: a single Next.js app (`who-is-miles-guo`) backed by Sanity CMS. Remove all leftover Turborepo starter template stubs and their associated shared packages that nothing in the active app actually uses.

## What Gets Deleted

| Path | Reason |
|---|---|
| `apps/web` | Turborepo starter stub, never developed |
| `apps/docs` | Turborepo starter stub, never developed |
| `packages/ui` | Only consumed by `web` and `docs`; zero imports in `who-is-miles-guo` |
| `packages/eslint-config` | Orphaned once `web`/`docs` are removed |
| `packages/tailwind-config` | Orphaned once `web`/`docs` are removed |
| `packages/typescript-config` | Orphaned once `web`/`docs` are removed |

**Verification:** `grep -r "@repo/" apps/who-is-miles-guo/` returns no results, confirming the active app has zero workspace-package dependencies.

## What Gets Updated

| File | Change |
|---|---|
| Root `package.json` | Rename `"name"` from `"with-tailwind"` to `"nfsc-monorepo"` |
| `README.md` | Rewrite to reflect single-app structure |

## What Stays Unchanged

- `apps/who-is-miles-guo` — untouched, no refactoring in this chunk
- `turbo.json` — tasks (`build`, `lint`, `check-types`, `dev`) are generic and work fine with one app; no changes needed
- `pnpm-workspace.yaml` — wildcard globs (`apps/*`, `packages/*`) still work correctly with fewer matches; no changes needed

## End State

```
nfsc-monorepo/
├── apps/
│   └── who-is-miles-guo/   ← the only app
├── turbo.json
├── pnpm-workspace.yaml
├── package.json             ← name: "nfsc-monorepo"
├── pnpm-lock.yaml
└── README.md                ← rewritten
```

## Out of Scope (Future Chunks)

- Modernizing `who-is-miles-guo` internals (component structure, Sanity schema, data fetching)
- Building a real design system in `packages/ui` (new, purpose-built)
- CI/CD pipeline (GitHub Actions)
- Tooling improvements (stricter lint rules, type-checking pipeline)
