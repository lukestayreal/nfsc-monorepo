import { describe, expect, it, vi } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import {
  aboutTitle,
  notFoundHead,
  notFoundTitle,
  ogLocaleAlternates,
  pageLinks,
  postHead,
  siteHead,
} from './seo'
import { SITE_URL } from './site'

vi.mock('./image', () => ({
  shareImageUrl: () => 'https://cdn.example/share.jpg',
}))

const find = (
  meta: ReturnType<typeof siteHead>['meta'],
  key: 'name' | 'property',
  value: string,
) => meta.find((m) => (m as Record<string, unknown>)[key] === value)

describe('siteHead', () => {
  it('zh: title, url, share image and locale tags', () => {
    const { meta } = siteHead(LocaleEnum.zh, '/zh/about-miles')
    expect(meta).toContainEqual({
      title: '郭文贵 - 新中国联邦创始人, 共产党头号敌人 |  WiMG',
    })
    expect(find(meta, 'property', 'og:url')).toMatchObject({
      content: 'https://www.example.test/zh/about-miles',
    })
    expect(find(meta, 'property', 'og:image')).toMatchObject({
      content: 'https://www.example.test/og-zh.jpg',
    })
    expect(find(meta, 'property', 'og:image:alt')).toMatchObject({
      content: '郭文贵是谁？',
    })
    expect(find(meta, 'property', 'og:image:width')).toMatchObject({
      content: '1200',
    })
    expect(find(meta, 'property', 'og:image:height')).toMatchObject({
      content: '630',
    })
    expect(find(meta, 'property', 'og:image:type')).toMatchObject({
      content: 'image/jpeg',
    })
    expect(find(meta, 'property', 'og:type')).toMatchObject({
      content: 'website',
    })
    expect(find(meta, 'property', 'og:site_name')).toMatchObject({
      content: 'WiMG',
    })
    expect(find(meta, 'property', 'og:locale')).toMatchObject({
      content: 'zh_CN',
    })
    expect(find(meta, 'property', 'og:locale:alternate')).toBeUndefined()
    expect(find(meta, 'name', 'twitter:image')).toMatchObject({
      content: 'https://www.example.test/og-zh.jpg',
    })
    expect(find(meta, 'name', 'twitter:image:alt')).toMatchObject({
      content: '郭文贵是谁？',
    })
    expect(find(meta, 'name', 'twitter:card')).toMatchObject({
      content: 'summary_large_image',
    })
    expect(find(meta, 'name', 'description')).toMatchObject({
      content: expect.stringContaining('郭文贵是中国著名的商人'),
    })
  })

  it('en: description, alt and locale', () => {
    const { meta } = siteHead(LocaleEnum.en, '/en')
    expect(meta).toContainEqual({
      title: 'Miles Guo - the founder of NFSC, also the No.1 enemy of CCP | WiMG',
    })
    for (const [key, value] of [
      ['name', 'description'],
      ['property', 'og:description'],
      ['name', 'twitter:description'],
    ] as const) {
      expect(find(meta, key, value)).toMatchObject({
        content: expect.stringContaining('Miles Guo is a prominent'),
      })
    }
    expect(find(meta, 'property', 'og:image:alt')).toMatchObject({
      content: 'Who is Miles Guo?',
    })
    expect(find(meta, 'property', 'og:locale')).toMatchObject({
      content: 'en_US',
    })
    expect(find(meta, 'property', 'og:url')).toMatchObject({
      content: 'https://www.example.test/en',
    })
  })
})

const basePost = {
  _id: '1',
  language: 'en',
  languages: ['en', 'zh'],
  publishedAt: '2024-03-01T00:00:00Z',
  timeZone: null,
  city: null,
  happenedAtPrecision: null,
  title: 'Hello',
  mainImage: { _type: 'image' as const },
  excerpt: 'An excerpt',
  body: null,
  author: null,
  categories: [
    { title: 'A', slug: 'a' },
    { title: 'B', slug: 'b' },
  ],
  supportingSources: null,
  newsCoverage: null,
}

describe('page titles', () => {
  it('siteHead keeps <title>, og:title and twitter:title in step', () => {
    const { meta } = siteHead(LocaleEnum.en, '/en/about-miles', 'About Miles | WiMG')
    expect(meta).toContainEqual({ title: 'About Miles | WiMG' })
    expect(find(meta, 'property', 'og:title')).toMatchObject({
      content: 'About Miles | WiMG',
    })
    expect(find(meta, 'name', 'twitter:title')).toMatchObject({
      content: 'About Miles | WiMG',
    })
  })

  it.each([
    [LocaleEnum.en, 'About Mr. Guo | WiMG', 'Page not found | WiMG'],
    [LocaleEnum.zh, '关于文贵先生 | WiMG', '页面不存在 | WiMG'],
    [LocaleEnum.zhHant, '關於文貴先生 | WiMG', '頁面不存在 | WiMG'],
    [LocaleEnum.ja, '郭氏について | WiMG', 'ページが見つかりません | WiMG'],
    [LocaleEnum.ko, '궈원구이 씨 소개 | WiMG', '페이지를 찾을 수 없습니다 | WiMG'],
    [LocaleEnum.es, 'Sobre el Sr. Guo | WiMG', 'Página no encontrada | WiMG'],
  ])('%s: about and 404 titles', (locale, about, notFound) => {
    expect(aboutTitle(locale)).toBe(about)
    expect(notFoundTitle(locale)).toBe(notFound)
  })

  it('notFoundHead sets only the three title tags', () => {
    expect(notFoundHead(LocaleEnum.en).meta).toEqual([
      { title: 'Page not found | WiMG' },
      { name: 'twitter:title', content: 'Page not found | WiMG' },
      { property: 'og:title', content: 'Page not found | WiMG' },
    ])
  })
})

describe('postHead', () => {
  it('uses title, excerpt, category keywords and share image', () => {
    const { meta } = postHead(basePost, LocaleEnum.en, '/en/post/hello')
    expect(meta).toContainEqual({ title: 'Hello' })
    expect(find(meta, 'name', 'description')).toMatchObject({
      content: 'An excerpt',
    })
    expect(find(meta, 'name', 'keywords')).toMatchObject({ content: 'A, B' })
    expect(find(meta, 'property', 'og:image')).toMatchObject({
      content: 'https://cdn.example/share.jpg',
    })
    expect(find(meta, 'name', 'twitter:image')).toMatchObject({
      content: 'https://cdn.example/share.jpg',
    })
    expect(find(meta, 'property', 'og:image:width')).toMatchObject({
      content: '1200',
    })
    expect(find(meta, 'name', 'twitter:card')).toMatchObject({
      content: 'summary_large_image',
    })
    expect(find(meta, 'property', 'og:type')).toMatchObject({
      content: 'article',
    })
    expect(find(meta, 'property', 'og:url')).toMatchObject({
      content: 'https://www.example.test/en/post/hello',
    })
    expect(find(meta, 'property', 'article:published_time')).toMatchObject({
      content: '2024-03-01T00:00:00Z',
    })
    expect(JSON.stringify(meta)).not.toContain('Your alt text')
  })

  it('image alt falls back to the post title', () => {
    const { meta } = postHead(basePost, LocaleEnum.en, '/en/post/hello')
    expect(find(meta, 'property', 'og:image:alt')).toMatchObject({
      content: 'Hello',
    })
  })

  it('uses mainImage.alt when set', () => {
    const { meta } = postHead(
      { ...basePost, mainImage: { _type: 'image', alt: 'Cover' } },
      LocaleEnum.en,
      '/en/post/hello',
    )
    expect(find(meta, 'property', 'og:image:alt')).toMatchObject({
      content: 'Cover',
    })
    expect(find(meta, 'name', 'twitter:image:alt')).toMatchObject({
      content: 'Cover',
    })
  })

  it('without mainImage emits no image tags (parent site image shows through)', () => {
    const { meta } = postHead(
      { ...basePost, excerpt: null, mainImage: null },
      LocaleEnum.en,
      '/en/post/hello',
    )
    expect(find(meta, 'name', 'description')).toMatchObject({
      content: expect.stringContaining('Miles Guo is a prominent'),
    })
    expect(find(meta, 'property', 'og:image')).toBeUndefined()
    expect(find(meta, 'property', 'og:image:width')).toBeUndefined()
    expect(find(meta, 'name', 'twitter:image')).toBeUndefined()
  })

  it('zh post has zh locale tags', () => {
    const { meta } = postHead(basePost, LocaleEnum.zh, '/zh/post/hello')
    expect(find(meta, 'property', 'og:locale')).toMatchObject({
      content: 'zh_CN',
    })
  })
})

describe('ogLocaleAlternates', () => {
  it('lists every other locale, in order', () => {
    expect(ogLocaleAlternates(LocaleEnum.zh)).toEqual([
      'en_US',
      'zh_TW',
      'ja_JP',
      'ko_KR',
      'es_ES',
    ])
    expect(ogLocaleAlternates(LocaleEnum.en)).not.toContain('en_US')
  })
})

describe('pageLinks', () => {
  it('home: canonical, all six alternates, x-default to the redirecting root', () => {
    expect(pageLinks(LocaleEnum.ja, '')).toEqual([
      { rel: 'canonical', href: `${SITE_URL}/ja` },
      { rel: 'alternate', hrefLang: 'en', href: `${SITE_URL}/en` },
      { rel: 'alternate', hrefLang: 'zh-Hans', href: `${SITE_URL}/zh` },
      { rel: 'alternate', hrefLang: 'zh-Hant', href: `${SITE_URL}/zh-hant` },
      { rel: 'alternate', hrefLang: 'ja', href: `${SITE_URL}/ja` },
      { rel: 'alternate', hrefLang: 'ko', href: `${SITE_URL}/ko` },
      { rel: 'alternate', hrefLang: 'es', href: `${SITE_URL}/es` },
      { rel: 'alternate', hrefLang: 'x-default', href: `${SITE_URL}/` },
    ])
  })

  it('other pages: x-default is English', () => {
    const links = pageLinks(LocaleEnum.zh, '/about-miles')
    expect(links[0]).toEqual({ rel: 'canonical', href: `${SITE_URL}/zh/about-miles` })
    expect(links.at(-1)).toEqual({
      rel: 'alternate',
      hrefLang: 'x-default',
      href: `${SITE_URL}/en/about-miles`,
    })
  })

  it('lists only served locales and drops x-default without English', () => {
    const links = pageLinks(LocaleEnum.zh, '/post/x', [LocaleEnum.zh, LocaleEnum.zhHant])
    expect(links.map((l) => l.hrefLang)).toEqual([undefined, 'zh-Hans', 'zh-Hant'])
  })
})

describe('postHead links', () => {
  it('alternates follow the languages the slug exists in', () => {
    const { links } = postHead(
      { ...basePost, language: 'zh', languages: ['zh'] },
      LocaleEnum.zhHant,
      '/zh-hant/post/hello',
    )
    expect(links).toEqual([
      { rel: 'canonical', href: `${SITE_URL}/zh-hant/post/hello` },
      { rel: 'alternate', hrefLang: 'zh-Hans', href: `${SITE_URL}/zh/post/hello` },
      { rel: 'alternate', hrefLang: 'zh-Hant', href: `${SITE_URL}/zh-hant/post/hello` },
    ])
  })
})
