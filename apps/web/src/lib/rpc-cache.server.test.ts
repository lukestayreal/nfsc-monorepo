import { beforeEach, describe, expect, it, vi } from 'vitest'

const requestHeaders = new Map<string, string>()
const setResponseHeader = vi.fn()
vi.mock('@tanstack/react-start/server', () => ({
  getRequestHeader: (name: string) => requestHeaders.get(name),
  setResponseHeader: (...args: unknown[]) => setResponseHeader(...args),
}))

import { PAGE_CACHE_CONTROL } from './cache'
import { cacheRpcResponse } from './rpc-cache.server'

describe('cacheRpcResponse', () => {
  beforeEach(() => {
    requestHeaders.clear()
    setResponseHeader.mockClear()
  })

  it('sets CDN caching for direct server-fn calls', () => {
    requestHeaders.set('x-tsr-serverfn', 'true')
    cacheRpcResponse()
    expect(setResponseHeader).toHaveBeenCalledWith('cache-control', PAGE_CACHE_CONTROL)
    expect(setResponseHeader).toHaveBeenCalledWith('vary', 'accept')
  })

  it('leaves SSR page responses to the route headers', () => {
    cacheRpcResponse()
    expect(setResponseHeader).not.toHaveBeenCalled()
  })
})
