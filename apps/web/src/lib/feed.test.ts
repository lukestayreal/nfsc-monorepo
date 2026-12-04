import { describe, expect, it } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import { buildFeed } from './feed'

const posts = [
  {
    title: 'First <post> & more',
    slug: 'first',
    publishedAt: '2026-01-02T23:30:00-08:00',
    excerpt: 'Excerpt one',
  },
  { title: 'Second', slug: 'second', publishedAt: null, excerpt: null },
  { title: null, slug: 'untitled', publishedAt: null, excerpt: null },
]
const siteUrl = 'https://whoismilesguo.info'

describe('buildFeed', () => {
  const xml = buildFeed(posts, { siteUrl, locale: LocaleEnum.en })

  it('builds an RSS 2.0 channel with the site title', () => {
    expect(xml).toContain('<rss version="2.0"')
    expect(xml).toContain('<title>Who is Miles Guo? | WiMG</title>')
    expect(xml).not.toContain('Spencer Sharp')
  })

  it('links items to locale post urls and escapes text', () => {
    expect(xml).toContain(`<link>${siteUrl}/en/post/first</link>`)
    expect(xml).toContain(`<link>${siteUrl}/en/post/second</link>`)
    expect(xml).toContain('First &lt;post&gt; &amp; more')
    expect(xml).not.toContain('untitled')
  })

  it('formats pubDate in UTC', () => {
    expect(xml).toContain('<pubDate>Sat, 03 Jan 2026 07:30:00 GMT</pubDate>')
  })

  it('builds a zh feed', () => {
    const zh = buildFeed(posts, { siteUrl, locale: LocaleEnum.zh })
    expect(zh).toContain('<title>谁是郭文贵? | WiMG</title>')
    expect(zh).toContain('<language>zh</language>')
    expect(zh).toContain(`<link>${siteUrl}/zh/post/first</link>`)
    expect(zh).toContain(`/feed.xml?lang=zh`)
  })

  it('strips a trailing slash from siteUrl', () => {
    const x = buildFeed(posts, { siteUrl: `${siteUrl}/`, locale: LocaleEnum.en })
    expect(x).toContain(`<link>${siteUrl}/en/post/first</link>`)
  })
})
