// About page: how many featured posts and latest posts to show.
export const FEATURED_COUNT = 3
export const LATEST_COUNT = 5

type WithSlug = { slug: string | null }

/**
 * The latest posts minus the featured ones, so the About page never lists a
 * featured post twice. `posts` must be over-fetched by `featured.length` so
 * `limit` posts remain; order (newest first) is kept.
 */
export const latestExcludingFeatured = <T extends WithSlug>(
  posts: T[],
  featured: WithSlug[],
  limit = LATEST_COUNT,
) => {
  const featuredSlugs = new Set(featured.map((p) => p.slug))
  return posts.filter((p) => !featuredSlugs.has(p.slug)).slice(0, limit)
}
