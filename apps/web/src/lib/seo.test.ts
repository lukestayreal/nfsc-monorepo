import { describe, expect, it, vi } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import { postHead, siteHead } from './seo'

vi.mock('./image', () => ({
  urlFor: () => ({ url: () => 'https://cdn.example/main.jpg' }),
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
    expect(find(meta, 'property', 'og:locale:alternate')).toMatchObject({
      content: 'en_US',
    })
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
  publishedAt: '2024-03-01T00:00:00Z',
  title: 'Hello',
  mainImage: { _type: 'image' as const },
  excerpt: 'An excerpt',
  body: null,
  markdown: null,
  author: null,
  categories: [
    { title: 'A', slug: 'a' },
    { title: 'B', slug: 'b' },
  ],
}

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
    expect(find(meta, 'property', 'og:locale:alternate')).toMatchObject({
      content: 'en_US',
    })
  })
})
