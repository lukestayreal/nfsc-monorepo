import {
  isLocale,
  locales,
  servedLocales,
  type LocaleEnum,
  type SITEMAP_POSTS_QUERY_RESULT,
} from '@nfsc/content'
import { pageLinks } from './seo'

const escapeXml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** One <url> per served locale, each listing every alternate (same as the page's hreflang). */
function urlEntries(
  rest: string,
  served: readonly LocaleEnum[],
  lastmod?: string,
): string[] {
  return served.map((locale) => {
    const [canonical, ...alternates] = pageLinks(locale, rest, served)
    return [
      '  <url>',
      `    <loc>${escapeXml(canonical.href)}</loc>`,
      ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
      ...alternates.map(
        (a) =>
          `    <xhtml:link rel="alternate" hreflang="${a.hrefLang}" href="${escapeXml(a.href)}"/>`,
      ),
      '  </url>',
    ].join('\n')
  })
}

/** Sitemap of the home and about pages plus every post, in every locale that serves it. */
export function buildSitemap(posts: SITEMAP_POSTS_QUERY_RESULT): string {
  const bySlug = new Map<string, { languages: string[]; lastmod: string }>()
  for (const p of posts) {
    if (!isLocale(p.language)) continue
    const entry = bySlug.get(p.slug) ?? { languages: [], lastmod: p._updatedAt }
    entry.languages.push(p.language)
    if (p._updatedAt > entry.lastmod) entry.lastmod = p._updatedAt
    bySlug.set(p.slug, entry)
  }

  const urls = [
    ...urlEntries('', locales),
    ...urlEntries('/about-miles', locales),
    ...[...bySlug.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .flatMap(([slug, { languages, lastmod }]) =>
        urlEntries(
          `/post/${encodeURIComponent(slug)}`,
          servedLocales(languages),
          lastmod,
        ),
      ),
  ]

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n')
}
