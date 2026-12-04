import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/image', () => ({
  urlFor: () => ({ url: () => 'https://cdn.example/x.jpg' }),
  imageUrl: () => 'https://cdn.example/x.jpg',
  shareImageUrl: () => 'https://cdn.example/share.jpg',
}))

import { Route } from './$locale'

const head = (params: Record<string, string>) =>
  (Route.options.head as (ctx: unknown) => { meta?: Record<string, string>[] })(
    { params },
  )

describe('$locale route head', () => {
  // The home page (?category=...) inherits this, so og:url never has a query.
  it('sets og:url to the locale root', () => {
    const { meta } = head({ locale: 'en' })
    expect(meta?.find((m) => m.property === 'og:url')?.content).toBe(
      'https://www.example.test/en',
    )
  })
})
