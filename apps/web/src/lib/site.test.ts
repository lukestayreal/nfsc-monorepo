import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('absoluteUrl', () => {
  it('joins SITE_URL and path', async () => {
    const { absoluteUrl } = await import('./site')
    expect(absoluteUrl('/en/about-miles')).toBe(
      'https://www.example.test/en/about-miles',
    )
  })

  it('strips trailing slash from VITE_SITE_URL', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_SITE_URL', 'https://www.example.test/')
    const { absoluteUrl } = await import('./site')
    expect(absoluteUrl('/en')).toBe('https://www.example.test/en')
  })

  it('falls back to the production www origin when unset', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_SITE_URL', '')
    const { SITE_URL } = await import('./site')
    expect(SITE_URL).toBe('https://www.whoismilesguo.info')
  })
})
