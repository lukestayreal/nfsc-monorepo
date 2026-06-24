# Remove Dead Weight — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Delete all unused Turborepo starter stubs and orphaned packages, leaving the monorepo with exactly one app and no dead weight.

**Architecture:** Pure deletion — no new code is written. Each task removes a surface area, then verifies the active app (`who-is-miles-guo`) still builds cleanly before committing. The build is the test suite for this plan.

**Tech Stack:** pnpm 10, Turborepo 2.5.4, Next.js 15, Node ≥18

## Global Constraints

- Do NOT touch anything inside `apps/who-is-miles-guo/` — this app is out of scope
- Do NOT modify `turbo.json` or `pnpm-workspace.yaml` — wildcard globs still work correctly after deletions
- All verification commands run from the **monorepo root** (`/Users/luke/Projects/nfsc-monorepo`)
- Each task ends with a commit before moving to the next

---

### Task 1: Delete unused app stubs

**Files:**
- Delete: `apps/web/` (entire directory)
- Delete: `apps/docs/` (entire directory)
- Modify: `pnpm-lock.yaml` (updated automatically by `pnpm install`)

**Interfaces:**
- Consumes: nothing from earlier tasks
- Produces: a workspace with only `apps/who-is-miles-guo` under `apps/`

- [ ] **Step 1: Confirm the active app has no @repo workspace dependencies**

```bash
grep -r "@repo/" apps/who-is-miles-guo/
```

Expected: no output. If any `@repo/*` hits appear, stop and reassess — do not proceed until confirmed empty.

- [ ] **Step 2: Delete apps/web**

```bash
rm -rf apps/web
```

- [ ] **Step 3: Delete apps/docs**

```bash
rm -rf apps/docs
```

- [ ] **Step 4: Update the lockfile**

```bash
pnpm install
```

Expected: lockfile updates, no errors. pnpm may print warnings about removed packages — that's fine.

- [ ] **Step 5: Verify who-is-miles-guo still builds**

```bash
pnpm build --filter who-is-miles-guo
```

Expected: build completes successfully. `.next/` directory is populated inside `apps/who-is-miles-guo/`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: remove unused web and docs app stubs"
```

---

### Task 2: Delete orphaned shared packages

**Files:**
- Delete: `packages/ui/` (entire directory)
- Delete: `packages/eslint-config/` (entire directory)
- Delete: `packages/tailwind-config/` (entire directory)
- Delete: `packages/typescript-config/` (entire directory)
- Modify: `pnpm-lock.yaml` (updated automatically by `pnpm install`)

**Interfaces:**
- Consumes: clean workspace from Task 1 (only `apps/who-is-miles-guo` remains)
- Produces: a `packages/` directory that is empty (the wildcard glob in `pnpm-workspace.yaml` still works with zero matches)

- [ ] **Step 1: Delete packages/ui**

```bash
rm -rf packages/ui
```

- [ ] **Step 2: Delete packages/eslint-config**

```bash
rm -rf packages/eslint-config
```

- [ ] **Step 3: Delete packages/tailwind-config**

```bash
rm -rf packages/tailwind-config
```

- [ ] **Step 4: Delete packages/typescript-config**

```bash
rm -rf packages/typescript-config
```

- [ ] **Step 5: Update the lockfile**

```bash
pnpm install
```

Expected: lockfile updates cleanly. No errors.

- [ ] **Step 6: Verify build, lint, and types all pass**

```bash
pnpm build --filter who-is-miles-guo && pnpm lint --filter who-is-miles-guo && pnpm check-types --filter who-is-miles-guo
```

Expected: all three commands exit 0.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: remove orphaned shared packages (ui, eslint-config, tailwind-config, typescript-config)"
```

---

### Task 3: Update repo metadata

**Files:**
- Modify: `package.json` (root) — rename `"name"` field
- Modify: `README.md` — full rewrite

**Interfaces:**
- Consumes: clean monorepo from Tasks 1 and 2
- Produces: accurate repo identity and documentation

- [ ] **Step 1: Update root package.json name**

Open `package.json` at the repo root. Change:

```json
"name": "with-tailwind",
```

to:

```json
"name": "nfsc-monorepo",
```

No other fields need changing.

- [ ] **Step 2: Rewrite README.md**

Replace the entire contents of `README.md` with:

```markdown
# nfsc-monorepo

Monorepo for NFSC web properties. Powered by [Turborepo](https://turbo.build/repo) and [pnpm](https://pnpm.io).

## Apps

- `apps/who-is-miles-guo` — Next.js 15 site backed by Sanity CMS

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
```

- [ ] **Step 3: Verify the final repo structure looks correct**

```bash
ls apps/ && ls packages/
```

Expected:
```
apps/:
who-is-miles-guo

packages/:
(empty or no output)
```

- [ ] **Step 4: Run a final full build to confirm everything is clean**

```bash
pnpm build
```

Expected: only `who-is-miles-guo` builds. Exit 0.

- [ ] **Step 5: Commit**

```bash
git add package.json README.md
git commit -m "chore: update repo name and README to reflect single-app structure"
```
