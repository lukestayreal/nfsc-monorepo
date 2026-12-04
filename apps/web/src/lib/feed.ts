import { LocaleEnum, type FEED_POSTS_QUERYResult } from '@nfsc/content'
import { messages } from '@/i18n/messages'

const escapeXml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

// RFC 822 date in UTC (Date#toUTCString is GMT-based and locale independent).
const rfc822 = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d.toUTCString()
}

export function buildFeed(
  posts: FEED_POSTS_QUERYResult,
  opts: { siteUrl: string; locale: LocaleEnum },
): string {
  const siteUrl = opts.siteUrl.replace(/\/+$/, '')
  const { locale } = opts
  const m = messages[locale]
  const title = `${m.homePage.title} | WiMG`
  const home = `${siteUrl}/${locale}`
  const feedUrl = `${siteUrl}/feed.xml${locale === LocaleEnum.en ? '' : `?lang=${locale}`}`

  const items = posts
    .filter((p) => p.slug && p.title)
    .map((p) => {
      const url = `${home}/post/${encodeURIComponent(p.slug!)}`
      const pubDate = p.publishedAt ? rfc822(p.publishedAt) : null
      return [
        '    <item>',
        `      <title>${escapeXml(p.title!)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        p.excerpt ? `      <description>${escapeXml(p.excerpt)}</description>` : '',
        pubDate ? `      <pubDate>${pubDate}</pubDate>` : '',
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n')
    })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(title)}</title>`,
    `    <link>${escapeXml(home)}</link>`,
    `    <description>${escapeXml(m.metadata.description)}</description>`,
    `    <language>${locale}</language>`,
    `    <copyright>All rights reserved ${new Date().getUTCFullYear()}</copyright>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml"/>`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
}
