import { siteDate } from './date'

type Dated = { publishedAt: string | null }

/**
 * Sort posts by date (`asc` = oldest first) and group consecutive ones by
 * their site-calendar year, in that order. Does not mutate `posts`.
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
    const year = siteDate(post.publishedAt).year()
    const last = groups[groups.length - 1]
    if (last?.year === year) last.posts.push(post)
    else groups.push({ year, posts: [post] })
  }
  return groups
}
