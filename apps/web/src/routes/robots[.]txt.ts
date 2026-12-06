import { createFileRoute } from '@tanstack/react-router'
import { cachedResponse } from '@/lib/cache'
import { absoluteUrl } from '@/lib/site'

// Allow everything (same as having no robots.txt) and point at the sitemap.
export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () =>
        cachedResponse(
          `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`,
          'text/plain; charset=utf-8',
        ),
    },
  },
})
