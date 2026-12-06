import { createMiddleware, createStart } from '@tanstack/react-start'
import { canonicalPath, legacyRedirect } from '@/lib/redirects'

const permanent = (location: string) =>
  // Not Response.redirect: it rejects relative targets like '/en'.
  new Response(null, { status: 301, headers: { location } })

// Server-only env (never VITE_-prefixed).
const redirectMiddleware = createMiddleware({ type: 'request' }).server(
  ({ pathname, request, next }) => {
    const legacy = legacyRedirect(pathname, process.env.STUDIO_URL ?? '')
    if (legacy) return permanent(legacy)
    const canonical = canonicalPath(pathname)
    if (canonical) return permanent(canonical + new URL(request.url).search)
    return next()
  },
)

export const startInstance = createStart(() => ({
  requestMiddleware: [redirectMiddleware],
}))
