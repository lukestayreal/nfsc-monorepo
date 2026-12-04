import { describe, expect, it, vi } from 'vitest'

const getCategoryPage = vi.fn()
vi.mock('@/lib/content.functions', () => ({
  getCategoryPage: (...args: unknown[]) => getCategoryPage(...args),
}))
vi.mock('@/lib/image', () => ({
  urlFor: () => ({ url: () => 'https://cdn.example/x.jpg' }),
  imageUrl: () => 'https://cdn.example/x.jpg',
  shareImageUrl: () => 'https://cdn.example/share.jpg',
}))

import { Route } from './category.$slug'

const load = (locale: string, slug: string) =>
  (Route.options.loader as (ctx: unknown) => Promise<unknown>)({
    params: { locale, slug },
  })

const head = (params: Record<string, string>) =>
  (Route.options.head as (ctx: unknown) => { meta?: Record<string, string>[] })(
    { params },
  )

describe('category route head', () => {
  it('sets og:url to the category path', () => {
    const { meta } = head({ locale: 'en', slug: 'himalaya-exchange-coin' })
    expect(meta?.find((m) => m.property === 'og:url')?.content).toBe(
      'https://www.example.test/en/category/himalaya-exchange-coin',
    )
  })

  it('returns {} for an invalid locale', () => {
    expect(head({ locale: 'xx', slug: 'a' })).toEqual({})
  })
})

describe('category route loader', () => {
  it('resolves with empty data (no throw) for an unknown category', async () => {
    const empty = { category: null, posts: [], categories: [] }
    getCategoryPage.mockResolvedValue(empty)
    await expect(load('en', 'nope')).resolves.toEqual(empty)
    expect(getCategoryPage).toHaveBeenCalledWith({
      data: { locale: 'en', slug: 'nope' },
    })
  })

  it('falls back to the default locale for an invalid locale param', async () => {
    getCategoryPage.mockResolvedValue({ category: null, posts: [], categories: [] })
    await load('xx', 'nope')
    const arg = getCategoryPage.mock.calls.at(-1)?.[0] as {
      data: { locale: string }
    }
    expect(arg.data.locale).not.toBe('xx')
  })
})
