import { eventDate, siteDate } from './date'

type Dated = { publishedAt: string | null; timeZone?: string | null }

/**
 * Sort posts by date (`asc` = oldest first) and group consecutive ones by
 * year, in that order. Posts are ordered by their UTC instant; the year is
 * the one the event happened in, in its own time zone (UTC without one).
 * Does not mutate `posts`.
 */
export function groupPostsByYear<T extends Dated>(
  posts: readonly T[],
  order: 'asc' | 'desc',
) {
  const groups: { year: number; posts: T[] }[] = []
  const sign = order === 'asc' ? 1 : -1
  for (const post of [...posts].sort(
    (p1, p2) => sign * siteDate(p1.publishedAt).diff(p2.publishedAt),
  )) {
    const year = eventDate(post.publishedAt, post.timeZone).year()
    const last = groups[groups.length - 1]
    if (last?.year === year) last.posts.push(post)
    else groups.push({ year, posts: [post] })
  }
  return groups
}
