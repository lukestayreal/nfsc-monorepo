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
