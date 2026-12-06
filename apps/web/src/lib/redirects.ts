import { isLocale } from '@nfsc/content'
import { matchTag } from './locale'

const LEGACY_PAGE = /^\/(en|zh)\/(?:about-us|articles|projects|uses|login)\/?$/
const STUDIO_PATH = /^\/studio(?:\/.*)?$/

/**
 * Old Next.js URLs that moved. Returns the redirect target, or null.
 * `/studio*` only redirects when a studio URL is configured (never to an
 * empty location).
 */
export function legacyRedirect(
  pathname: string,
  studioUrl: string,
): string | null {
  const page = LEGACY_PAGE.exec(pathname)
  if (page) return `/${page[1]}`
  if (studioUrl && STUDIO_PATH.test(pathname)) return studioUrl
  return null
}

// Looks like a BCP 47 language tag (en, en-US, zh-Hant-TW), not a file name.
const LANG_TAG_LIKE = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i

/**
 * The canonical form of a page path, or null when it is already canonical.
 * - Trailing slashes go (`/en/` → `/en`); otherwise the router answers with a
 *   307, which search engines treat as temporary.
 * - A first segment that is a language tag for a supported locale but not
 *   spelled as one (`/EN`, `/zh-TW`, `/en-US/post/x`) moves to that locale,
 *   keeping the rest of the path. Unknown first segments are left to the
 *   `$locale` route.
 */
export function canonicalPath(pathname: string): string | null {
  let path = pathname.length > 1 ? pathname.replace(/\/+$/, '') || '/' : pathname
  const [, first = '', ...rest] = path.split('/')
  if (first && !isLocale(first) && LANG_TAG_LIKE.test(first)) {
    const locale = matchTag(first.toLowerCase())
    if (locale) path = ['', locale, ...rest].join('/')
  }
  return path === pathname ? null : path
}
