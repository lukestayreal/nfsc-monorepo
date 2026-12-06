// Public site origin for absolute URLs in share tags (og:url, og:image).
// head() also runs on client-side navigation, so this must be a VITE_ var,
// not the server-only SITE_URL.
const DEFAULT_SITE_URL = 'https://www.whoismilesguo.info'

export const SITE_URL = (
  (import.meta.env.VITE_SITE_URL as string | undefined) || DEFAULT_SITE_URL
).replace(/\/+$/, '')

/** `path` starts with "/" and carries no query string. */
export const absoluteUrl = (path: string) => `${SITE_URL}${path}`

/** Path of a post page below `/{locale}`. */
export const postPath = (slug: string) => `/post/${encodeURIComponent(slug)}`
