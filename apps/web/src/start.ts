import { createMiddleware, createStart } from '@tanstack/react-start'
import { legacyRedirect } from '@/lib/redirects'

// Server-only env (never VITE_-prefixed).
const legacyRedirectMiddleware = createMiddleware({ type: 'request' }).server(
  ({ pathname, next }) => {
    const target = legacyRedirect(pathname, process.env.STUDIO_URL ?? '')
    // Not Response.redirect: it rejects relative targets like '/en'.
    if (target) return new Response(null, { status: 301, headers: { location: target } })
    return next()
  },
)

export const startInstance = createStart(() => ({
  requestMiddleware: [legacyRedirectMiddleware],
}))
