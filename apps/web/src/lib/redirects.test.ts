import { describe, expect, it } from 'vitest'
import { canonicalPath, legacyRedirect } from './redirects'

const STUDIO = 'https://studio.example.com'

describe('legacyRedirect', () => {
  it.each([
    ['/en/about-us', '/en'],
    ['/en/about-us/', '/en'],
    ['/zh/uses/', '/zh'],
    ['/en/articles', '/en'],
    ['/en/projects', '/en'],
    ['/en/login', '/en'],
  ])('%s -> %s', (path, target) => {
    expect(legacyRedirect(path, STUDIO)).toBe(target)
  })

  it('sends /studio and /studio/* to the studio url', () => {
    expect(legacyRedirect('/studio', STUDIO)).toBe(STUDIO)
    expect(legacyRedirect('/studio/structure/post', STUDIO)).toBe(STUDIO)
  })

  it('does not redirect /studio when no studio url is configured', () => {
    expect(legacyRedirect('/studio', '')).toBeNull()
    expect(legacyRedirect('/studio/structure/post', '')).toBeNull()
  })

  it('does not match lookalike paths', () => {
    expect(legacyRedirect('/studios', STUDIO)).toBeNull()
    expect(legacyRedirect('/en/about-us/x', STUDIO)).toBeNull()
  })

  it.each(['/en/post/x', '/fr/about-us', '/en/about-miles', '/en', '/'])(
    '%s -> null',
    (path) => {
      expect(legacyRedirect(path, STUDIO)).toBeNull()
    },
  )
})

describe('canonicalPath', () => {
  it.each([
    ['/en/', '/en'],
    ['/en/about-miles/', '/en/about-miles'],
    ['/en/post/x//', '/en/post/x'],
    ['/EN', '/en'],
    ['/EN/post/x', '/en/post/x'],
    ['/en-US/post/x', '/en/post/x'],
    ['/zh-TW', '/zh-hant'],
    ['/zh-Hant/post/x/', '/zh-hant/post/x'],
    ['/zh-CN', '/zh'],
    ['/ja-JP/about-miles', '/ja/about-miles'],
  ])('%s -> %s', (path, target) => {
    expect(canonicalPath(path)).toBe(target)
  })

  it.each([
    '/',
    '/en',
    '/zh-hant/post/x',
    '/fr/post/x',
    '/abc',
    '/robots.txt',
    '/feed.xml',
    '/_serverFn/abc',
    '/assets/index-abc.js',
  ])('%s is left alone', (path) => {
    expect(canonicalPath(path)).toBeNull()
  })
})
