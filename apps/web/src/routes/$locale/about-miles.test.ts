import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/content.functions', () => ({
  getAboutMilesData: vi.fn(),
}))
vi.mock('@/lib/image', () => ({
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

  it.each([
    ['en', 'About Mr. Guo | WiMG'],
    ['zh', '关于文贵先生 | WiMG'],
  ])('%s: own localized title, og:title in step', (locale, title) => {
    const { meta } = head({ locale })
    expect(meta).toContainEqual({ title })
    expect(meta?.find((m) => m.property === 'og:title')?.content).toBe(title)
    expect(meta?.find((m) => m.name === 'twitter:title')?.content).toBe(title)
  })
})
