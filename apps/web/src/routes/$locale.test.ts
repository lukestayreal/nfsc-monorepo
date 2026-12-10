import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/image', () => ({
  imageUrl: () => 'https://cdn.example/x.jpg',
  shareImageUrl: () => 'https://cdn.example/share.jpg',
}))

import { Route } from './$locale'

const head = (params: Record<string, string>, matches: unknown[] = []) =>
  (Route.options.head as (ctx: unknown) => { meta?: Record<string, string>[] })(
    { params, matches },
  )
const title = (meta?: Record<string, string>[]) =>
  meta?.find((m) => 'title' in m)?.title

describe('$locale route head', () => {
  // The home page (?category=...) inherits this, so og:url never has a query.
  it('sets og:url to the locale root', () => {
    const { meta } = head({ locale: 'en' })
    expect(meta?.find((m) => m.property === 'og:url')?.content).toBe(
      'https://www.example.test/en',
    )
  })
})

describe('$locale route head on a 404', () => {
  it('keeps the home title when nothing is missing', () => {
    expect(title(head({ locale: 'en' }, [{ status: 'success' }]).meta)).toMatch(
      /^Miles Guo - /,
    )
  })

  it.each([
    ['a thrown notFound()', { status: 'notFound' }],
    ['no matching route', { status: 'success', _notFound: true }],
  ])('uses the localized 404 title for %s', (_, match) => {
    const { meta } = head({ locale: 'ja' }, [match])
    expect(title(meta)).toBe('ページが見つかりません | WiMG')
    expect(meta?.find((m) => m.property === 'og:title')?.content).toBe(
      'ページが見つかりません | WiMG',
    )
  })

  it('unknown locale: English 404 title', () => {
    expect(title(head({ locale: 'fr' }, [{ status: 'notFound' }]).meta)).toBe(
      'Page not found | WiMG',
    )
  })
})

describe('$locale params.parse', () => {
  const parse = (Route.options.params as { parse: (raw: { locale: string }) => unknown }).parse

  it('passes supported locales through', () => {
    expect(parse({ locale: 'zh' })).toEqual({ locale: 'zh' })
  })

  it.each(['fr', 'abc', 'EN'])('throws notFound for %s', async (locale) => {
    const { isNotFound } = await import('@tanstack/react-router')
    let err: unknown
    try {
      parse({ locale })
    } catch (e) {
      err = e
    }
    expect(isNotFound(err)).toBe(true)
  })

  it('head falls back to the default locale for an unknown one', () => {
    const { meta } = head({ locale: 'fr' })
    expect(meta?.find((m) => m.property === 'og:url')?.content).toBe(
      'https://www.example.test/en',
    )
  })
})
