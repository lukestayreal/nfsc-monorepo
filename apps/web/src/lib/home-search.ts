// Plain TypeScript, no zod: this runs in the client entry (the home route's
// validateSearch is never code-split), and zod alone was ~40% of that bundle.

export type HomeOrder = 'asc' | 'desc'

/** What links may pass as the home page's search (and what the route yields). */
export type HomeSearchInput = {
  category?: string
  order?: HomeOrder
}

/** Search with defaults filled in. */
export type HomeSearch = { category?: string; order: HomeOrder }

/**
 * Empty/null counts as absent. The router JSON-parses search values, so
 * `?category=2024` arrives as a number; coerce instead of throwing.
 */
function parseCategory(v: unknown): string | undefined {
  if (v == null || v === '') return undefined
  return String(v)
}

/** Anything other than 'asc' | 'desc' falls back to 'asc' (no redirect). */
function parseOrder(v: unknown): HomeOrder {
  return v === 'desc' ? 'desc' : 'asc'
}

/** Normalise raw search values, defaulting `order` to 'asc'. */
export function homeSearchWithDefaults(raw: Record<string, unknown>): HomeSearch {
  const category = parseCategory(raw.category)
  return { ...(category ? { category } : {}), order: parseOrder(raw.order) }
}

/**
 * Same rules as `homeSearchWithDefaults`, but a missing `order` stays
 * missing: TanStack Router redirects to the canonical URL when validated
 * search differs from the request, and the home page must not redirect.
 * Consumers read `search.order ?? 'asc'`. Accepts anything (raw URL values).
 */
export function parseHomeSearch(raw: Record<string, unknown>): HomeSearchInput {
  const category = parseCategory(raw.category)
  return {
    ...(category ? { category } : {}),
    ...(raw.order === undefined ? {} : { order: parseOrder(raw.order) }),
  }
}

/**
 * Route-level validator: `parseHomeSearch`, typed by its input so
 * `<Link search>` to the home page is checked against `HomeSearchInput`.
 */
export const validateHomeSearch: (input: HomeSearchInput) => HomeSearchInput =
  parseHomeSearch
