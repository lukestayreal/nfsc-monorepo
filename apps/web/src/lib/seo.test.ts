import { describe, expect, it, vi } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import { postHead, siteHead } from './seo'

vi.mock('./image', () => ({
  urlFor: () => ({ url: () => 'https://cdn.example/main.jpg' }),
}))

const find = (
  meta: ReturnType<typeof siteHead>['meta'],
  key: 'name' | 'property',
  value: string,
) => meta.find((m) => (m as Record<string, unknown>)[key] === value)

describe('siteHead', () => {
  it('zh has title, og:image and twitter:card', () => {
    const { meta } = siteHead(LocaleEnum.zh)
    expect(meta).toContainEqual({
      title: '郭文贵 - 新中国联邦创始人, 共产党头号敌人 |  WiMG',
    })
    expect(find(meta, 'property', 'og:image')).toMatchObject({
      content: 'https://whoismilesguo.info/banner-zh.png',
    })
    expect(find(meta, 'name', 'twitter:card')).toMatchObject({
      content: 'summary_large_image',
    })
  })

  it('en has description', () => {
    const { meta } = siteHead(LocaleEnum.en)
    expect(find(meta, 'name', 'description')).toMatchObject({
      content: 'Click to know more about Miles Guo',
    })
    expect(find(meta, 'property', 'og:image')).toMatchObject({
      content: 'https://whoismilesguo.info/banner-en.png',
    })
  })
})

const basePost = {
  _id: '1',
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
  it('uses title, excerpt, category keywords and image', () => {
    const { meta } = postHead(basePost, LocaleEnum.en)
    expect(meta).toContainEqual({ title: 'Hello' })
    expect(find(meta, 'name', 'description')).toMatchObject({
      content: 'An excerpt',
    })
    expect(find(meta, 'name', 'keywords')).toMatchObject({ content: 'A, B' })
    expect(find(meta, 'property', 'og:image')).toMatchObject({
      content: 'https://cdn.example/main.jpg',
    })
    expect(find(meta, 'name', 'twitter:image')).toMatchObject({
      content: 'https://cdn.example/main.jpg',
    })
    expect(find(meta, 'name', 'twitter:card')).toMatchObject({
      content: 'summary_large_image',
    })
  })

  it('falls back to metadata.description without excerpt', () => {
    const { meta } = postHead(
      { ...basePost, excerpt: null, mainImage: null },
      LocaleEnum.en,
    )
    expect(find(meta, 'name', 'description')).toMatchObject({
      content: expect.stringContaining('Miles Guo is a prominent'),
    })
    expect(find(meta, 'property', 'og:image')).toBeUndefined()
  })
})
