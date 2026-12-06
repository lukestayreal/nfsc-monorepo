import { describe, expect, it, vi } from 'vitest'
import { isVersionSkewError, reloadOnceForSkew } from './skew'

describe('isVersionSkewError', () => {
  it('matches a missing TanStack server function', () => {
    expect(
      isVersionSkewError(
        new Error('Server function info not found for eyJmaWxlIjoi'),
      ),
    ).toBe(true)
  })

  it('matches stale chunk errors from each browser', () => {
    for (const msg of [
      'Failed to fetch dynamically imported module: https://x/assets/a.js',
      'error loading dynamically imported module',
      'Importing a module script failed.',
      'Unable to preload CSS for /assets/b.css',
    ]) {
      expect(isVersionSkewError(new Error(msg))).toBe(true)
    }
  })

  it('accepts plain objects and strings with a message', () => {
    expect(isVersionSkewError({ message: 'Server function info not found' })).toBe(true)
    expect(isVersionSkewError('Importing a module script failed.')).toBe(true)
  })

  it('ignores ordinary errors', () => {
    expect(isVersionSkewError(new Error('Not found'))).toBe(false)
    expect(isVersionSkewError(new TypeError('x is undefined'))).toBe(false)
    expect(isVersionSkewError(undefined)).toBe(false)
    expect(isVersionSkewError(null)).toBe(false)
  })
})

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
  }
}

describe('reloadOnceForSkew', () => {
  it('reloads the first time', () => {
    const reload = vi.fn()
    expect(reloadOnceForSkew({ storage: memoryStorage(), reload, now: () => 1_000 })).toBe(true)
    expect(reload).toHaveBeenCalledOnce()
  })

  it('does not reload again within 30s (no loop)', () => {
    const storage = memoryStorage()
    const reload = vi.fn()
    reloadOnceForSkew({ storage, reload, now: () => 1_000 })
    expect(reloadOnceForSkew({ storage, reload, now: () => 20_000 })).toBe(false)
    expect(reload).toHaveBeenCalledOnce()
  })

  it('reloads again for a later deployment', () => {
    const storage = memoryStorage()
    const reload = vi.fn()
    reloadOnceForSkew({ storage, reload, now: () => 1_000 })
    expect(reloadOnceForSkew({ storage, reload, now: () => 60_000 })).toBe(true)
    expect(reload).toHaveBeenCalledTimes(2)
  })

  it('never reloads without storage, since it could not stop a loop', () => {
    const reload = vi.fn()
    expect(reloadOnceForSkew({ storage: null, reload })).toBe(false)
    const throwing = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {},
    }
    expect(reloadOnceForSkew({ storage: throwing, reload })).toBe(false)
    expect(reload).not.toHaveBeenCalled()
  })
})
