import {
  getRequestHeader,
  setResponseHeader,
} from '@tanstack/react-start/server'
import { PAGE_CACHE_CONTROL } from './cache'

/**
 * Let the CDN cache a read-only server function's response when the browser
 * calls it directly (client-side navigation / preload: GET /_serverFn/...),
 * the same way SSR pages are cached. Without this Vercel sends
 * `max-age=0, must-revalidate` and every navigation hits Sanity.
 *
 * During SSR the function runs inside the page request; there the route's
 * `headers` (pageHeaders) decide, so leave the response alone.
 */
export function cacheRpcResponse() {
  if (getRequestHeader('x-tsr-serverfn') !== 'true') return
  setResponseHeader('cache-control', PAGE_CACHE_CONTROL)
  // The body format follows the Accept header (framed vs JSON).
  setResponseHeader('vary', 'accept')
}
