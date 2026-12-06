import { createFileRoute } from '@tanstack/react-router'
import { PAGE_CACHE_CONTROL } from '@/lib/cache'
import { getSitemapPosts } from '@/lib/content.functions'
import { buildSitemap } from '@/lib/sitemap'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () =>
        new Response(buildSitemap(await getSitemapPosts()), {
          headers: {
            'content-type': 'application/xml; charset=utf-8',
            'cache-control': PAGE_CACHE_CONTROL,
          },
        }),
    },
  },
})
