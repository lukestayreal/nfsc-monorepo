import { createFileRoute } from '@tanstack/react-router'
import { cachedResponse } from '@/lib/cache'
import { getSitemapPosts } from '@/lib/content.functions'
import { buildSitemap } from '@/lib/sitemap'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () =>
        cachedResponse(
          buildSitemap(await getSitemapPosts()),
          'application/xml; charset=utf-8',
        ),
    },
  },
})
