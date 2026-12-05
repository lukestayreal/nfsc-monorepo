import { describe, expect, it } from 'vitest'
import { PAGE_CACHE_CONTROL, pageHeaders } from './cache'

describe('pageHeaders', () => {
  it('caches normal pages', () => {
    expect(pageHeaders({ matches: [{ status: 'success' }] })).toEqual({
      'cache-control': PAGE_CACHE_CONTROL,
    })
  })
  it('does not cache not-found pages', () => {
    expect(pageHeaders({ matches: [{ status: 'notFound' }] })).toEqual({
      'cache-control': 'no-store',
    })
    expect(pageHeaders({ matches: [{ _notFound: true }] })).toEqual({
      'cache-control': 'no-store',
    })
  })
  it('does not cache error pages', () => {
    expect(
      pageHeaders({ matches: [{ status: 'success' }, { status: 'error' }] }),
    ).toEqual({ 'cache-control': 'no-store' })
  })
})
