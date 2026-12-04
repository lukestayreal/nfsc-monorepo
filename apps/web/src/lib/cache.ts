export const PAGE_CACHE_CONTROL =
  'public, s-maxage=300, stale-while-revalidate=86400'

export const NOT_FOUND_CACHE_CONTROL = 'no-store'

/** Route `headers` helper: cache pages at the CDN, but never cache 404s. */
export function pageHeaders(ctx?: {
  matches?: ReadonlyArray<{ status?: string; _notFound?: unknown }>
}) {
  const notFound = ctx?.matches?.some(
    (m) => m.status === 'notFound' || m._notFound,
  )
  return {
    'cache-control': notFound ? NOT_FOUND_CACHE_CONTROL : PAGE_CACHE_CONTROL,
  }
}
