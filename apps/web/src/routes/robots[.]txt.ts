import { createFileRoute } from '@tanstack/react-router'
import { PAGE_CACHE_CONTROL } from '@/lib/cache'
import { absoluteUrl } from '@/lib/site'

// Allow everything (same as having no robots.txt) and point at the sitemap.
export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () =>
        new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`, {
          headers: {
            'content-type': 'text/plain; charset=utf-8',
            'cache-control': PAGE_CACHE_CONTROL,
          },
        }),
    },
  },
})
