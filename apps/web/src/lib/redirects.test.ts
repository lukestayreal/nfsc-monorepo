import { describe, expect, it } from 'vitest'
import { legacyRedirect } from './redirects'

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
