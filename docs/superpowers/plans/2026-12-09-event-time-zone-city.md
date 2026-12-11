# Event time zone and city Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Posts can carry a time zone and a city; the web app shows the local date (and time when precise) with "纽约时间"-style labels and the city.

**Architecture:** Shared key lists in `@nfsc/content` feed both the Studio schema and the web app. `apps/web/src/lib/date.ts` gains an optional time-zone argument; a small `EventWhen` component renders date · time · zone · city for the timeline card and the article header.

**Tech Stack:** Sanity v4 schema, GROQ + sanity typegen, TanStack Start, dayjs (`utc` + `timezone` plugins), use-intl, vitest.

**Spec:** `docs/superpowers/specs/2026-12-09-event-time-zone-city-design.md`

## Global Constraints

- Time-zone keys → IANA: `newYork` → `America/New_York`, `beijing` → `Asia/Shanghai`, `taipei` → `Asia/Taipei`, `hongKong` → `Asia/Hong_Kong`. Sanity stores the key (spec amended: keys, not IANA names, so message keys stay simple).
- City keys: `newYork`, `washington`, `beijing`, `taipei`, `hongKong`.
- Both fields optional. No time zone → UTC, exactly as today.
- Hour:minute shown only when `happenedAtPrecision == 'time'`, format `HH:mm`.
- Labels in all six message files under `event.timeZone.*` and `event.city.*`; the messages test enforces equal keys.

## Review Focus

- An unknown stored key (removed from the list later) → ignored, date falls back to UTC, no crash. Test in Task 2.
- `null` date with a time zone → same "missing" text as today. Test in Task 2.
- Event at 2020-06-04T13:24Z with `newYork` → June 4 (not 5); with `beijing` → June 4 21:24; 2020-06-05T01:23Z with `newYork` → June 4. Test in Task 2.
- Year grouping near New Year: 2021-01-01T02:00Z in `newYork` belongs to 2020. Test in Task 2 (`eventDate(...).year()`).
- `stripLeadingDate` compares against the local date. Test in Task 2.

---

### Task 1: Shared keys + Studio fields + queries/types

**Files:** Create `packages/content/src/event.ts` (export from `index.ts`); modify `apps/studio/schemaTypes/postType.ts`, `datetimePrecisionTyp.ts`; `packages/content/src/queries/post.queries.ts`; regenerate `schema.json` / `types.ts`.

**Produces:** `EVENT_TIME_ZONES: Record<EventTimeZone, string>` (key → IANA), `EventTimeZone`, `EVENT_CITIES: readonly EventCity[]`, `EventCity`. Query results gain `timeZone`, `city`, `happenedAtPrecision` (timeline/category/post page/featured) and `timeZone` on previous/next/related.

- [ ] Add the module; Studio `timeZone` and `city` string fields with `options.list` (titles "New York 纽约时间" etc.), precision list gets `{ title: 'Time', value: 'time' }`.
- [ ] Project the fields in the queries; run `pnpm typegen`; `pnpm check-types` passes.
- [ ] Commit.

### Task 2: Date helpers with time zone

**Files:** `apps/web/src/lib/date.ts`, `date.test.ts`.

**Consumes:** `EVENT_TIME_ZONES`. **Produces:** `eventDate(date: string | null, timeZone?: string | null): Dayjs`; `displayDate(locale, date, timeZone?)`, `displayMonthDay(locale, date, timeZone?)`, `displayTime(date, timeZone?): string` (`HH:mm`), `stripLeadingDate(title, date, timeZone?)`.

- [ ] Write the Review Focus tests; run, see them fail.
- [ ] Extend dayjs with `timezone`; implement; existing tests still pass.
- [ ] Commit.

### Task 3: Display

**Files:** create `apps/web/src/components/event-when.tsx`; modify `timeline.tsx`, `ArticleLayout.tsx`, `post-navigation.tsx`, `featuredPosts.tsx`; six message files.

**Consumes:** Task 1 fields, Task 2 helpers. `EventWhen({ locale, date, timeZone, city, precision, full })` renders `<time>` with date (`full` → `displayDate`, else `displayMonthDay`), then `HH:mm` when precise, then zone label, then `· city`.

- [ ] Add messages (en/zh/zh-hant/ja/ko/es); messages test passes.
- [ ] Timeline groups years with `eventDate(...).year()` and renders `EventWhen`; article header likewise with `full`; neighbours/featured pass `timeZone`.
- [ ] `pnpm test`, `pnpm check-types`, `pnpm lint` pass; check in the browser by temporarily feeding a post a zone/city.
- [ ] Commit.
