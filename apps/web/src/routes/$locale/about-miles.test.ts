import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/content.functions', () => ({
  getAboutMilesData: vi.fn(),
}))
vi.mock('@/lib/image', () => ({
  urlFor: () => ({ url: () => 'https://cdn.example/x.jpg' }),
  imageUrl: () => 'https://cdn.example/x.jpg',
  shareImageUrl: () => 'https://cdn.example/share.jpg',
}))

import { Route } from './about-miles'

const head = (params: Record<string, string>) =>
  (Route.options.head as (ctx: unknown) => { meta?: Record<string, string>[] })(
    { params },
  )

describe('about-miles route head', () => {
  it('sets og:url to the about-miles path', () => {
    const { meta } = head({ locale: 'zh' })
    expect(meta?.find((m) => m.property === 'og:url')?.content).toBe(
      'https://www.example.test/zh/about-miles',
    )
  })

  it('returns {} for an invalid locale', () => {
    expect(head({ locale: 'xx' })).toEqual({})
  })
})
