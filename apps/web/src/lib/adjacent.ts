import { siteDate } from './date'

type Dated = { slug: string | null; publishedAt: string | null }

/**
 * The events just before and after `slug` in timeline order (oldest first).
 * Posts without a slug or date are left out, as the timeline can't link them.
 */
export function adjacentPosts<T extends Dated>(
  posts: readonly T[],
  slug: string,
): { previous: T | null; next: T | null } {
  const ordered = posts
    .filter((p) => p.slug && p.publishedAt)
    .sort((a, b) => siteDate(a.publishedAt).diff(b.publishedAt))
  const i = ordered.findIndex((p) => p.slug === slug)
  if (i === -1) return { previous: null, next: null }
  return { previous: ordered[i - 1] ?? null, next: ordered[i + 1] ?? null }
}
