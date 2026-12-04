import { z } from 'zod'

// Input keys stay optional so <Link>/redirect callers need not pass them.
export const homeSearchSchema = z.object({
  // Empty/null counts as absent. The router JSON-parses search values, so
  // `?category=2024` arrives as a number; coerce instead of throwing.
  category: z.preprocess(
    (v) => (v == null || v === '' ? undefined : String(v)),
    z.string().optional(),
  ),
  // Anything other than 'asc' | 'desc' falls back to 'asc' (no redirect).
  order: z.enum(['asc', 'desc']).catch('asc').default('asc'),
})

export type HomeSearch = z.infer<typeof homeSearchSchema>

/**
 * Route-level validator. Same rules as `homeSearchSchema`, but a missing
 * `order` stays missing: TanStack Router redirects to the canonical URL when
 * validated search differs from the request, and the home page must not
 * redirect. Consumers read `search.order ?? 'asc'`.
 */
export function validateHomeSearch(raw: Record<string, unknown>): {
  category?: string
  order?: 'asc' | 'desc'
} {
  const { category, order } = homeSearchSchema.parse(raw)
  return {
    ...(category ? { category } : {}),
    ...(raw.order === undefined ? {} : { order }),
  }
}
