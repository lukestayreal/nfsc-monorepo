export const PAGE_CACHE_CONTROL =
  'public, s-maxage=300, stale-while-revalidate=86400'

const NOT_FOUND_CACHE_CONTROL = 'no-store'

type MatchStatus = { status?: string; _notFound?: unknown }

/** True when some match is a 404 (a thrown notFound() or no matching route). */
export const hasNotFound = (matches?: ReadonlyArray<MatchStatus>) =>
  !!matches?.some((m) => m.status === 'notFound' || m._notFound)

/** Route `headers` helper: cache pages at the CDN, but never 404s or errors. */
export function pageHeaders(ctx?: { matches?: ReadonlyArray<MatchStatus> }) {
  const uncacheable =
    hasNotFound(ctx?.matches) ||
    !!ctx?.matches?.some((m) => m.status === 'error')
  return {
    'cache-control': uncacheable ? NOT_FOUND_CACHE_CONTROL : PAGE_CACHE_CONTROL,
  }
}

/** Response for server routes (feed, sitemap, robots), cached like pages. */
export const cachedResponse = (body: string, contentType: string) =>
  new Response(body, {
    headers: {
      'content-type': contentType,
      'cache-control': PAGE_CACHE_CONTROL,
    },
  })
