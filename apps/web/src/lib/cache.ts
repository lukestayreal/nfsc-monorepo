export const PAGE_CACHE_CONTROL =
  'public, s-maxage=300, stale-while-revalidate=86400'

export const NOT_FOUND_CACHE_CONTROL = 'no-store'

/** Route `headers` helper: cache pages at the CDN, but never 404s or errors. */
export function pageHeaders(ctx?: {
  matches?: ReadonlyArray<{ status?: string; _notFound?: unknown }>
}) {
  const uncacheable = ctx?.matches?.some(
    (m) => m.status === 'notFound' || m.status === 'error' || m._notFound,
  )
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
