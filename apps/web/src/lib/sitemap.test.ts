import { describe, expect, it } from 'vitest'
import { buildSitemap } from './sitemap'
import { SITE_URL } from './site'

const locs = (xml: string) =>
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE_URL, ''))

describe('buildSitemap', () => {
  it('lists home and about in all six locales', () => {
    const xml = buildSitemap([])
    expect(locs(xml)).toEqual([
      '/en', '/zh', '/zh-hant', '/ja', '/ko', '/es',
      '/en/about-miles', '/zh/about-miles', '/zh-hant/about-miles', '/ja/about-miles', '/ko/about-miles', '/es/about-miles',
    ])
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"')
  })

  it('lists a post only where it is served, with the newest lastmod', () => {
    const xml = buildSitemap([
      { slug: 'a', language: 'zh', _updatedAt: '2024-01-01T00:00:00Z' },
      { slug: 'b', language: 'en', _updatedAt: '2024-01-01T00:00:00Z' },
      { slug: 'b', language: 'ja', _updatedAt: '2024-05-01T00:00:00Z' },
    ])
    expect(locs(xml).filter((l) => l.includes('/post/'))).toEqual([
      '/zh/post/a', '/zh-hant/post/a',
      '/en/post/b', '/ja/post/b', '/ko/post/b', '/es/post/b',
    ])
    const b = xml.slice(xml.indexOf('/en/post/b'))
    expect(b).toContain('<lastmod>2024-05-01T00:00:00Z</lastmod>')
    expect(b).toContain(`hreflang="ja" href="${SITE_URL}/ja/post/b"`)
    expect(b).toContain(`hreflang="x-default" href="${SITE_URL}/en/post/b"`)
  })

  it('skips unknown languages and encodes slugs', () => {
    const xml = buildSitemap([
      { slug: 'x y', language: 'fr', _updatedAt: '2024-01-01T00:00:00Z' },
      { slug: 'a&b', language: 'en', _updatedAt: '2024-01-01T00:00:00Z' },
    ])
    expect(xml).not.toContain('x%20y')
    expect(xml).toContain('/en/post/a%26b')
  })
})
