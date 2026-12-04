import { createFileRoute } from '@tanstack/react-router'
import { defaultLocale, isLocale } from '@nfsc/content'
import { PAGE_CACHE_CONTROL } from '@/lib/cache'
import { getFeedPosts } from '@/lib/content.functions'
import { buildFeed } from '@/lib/feed'

// /feed.xml -> en, /feed.xml?lang=zh -> zh (invalid lang falls back to en)
export const Route = createFileRoute('/feed.xml')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const lang = url.searchParams.get('lang')
        const locale = isLocale(lang) ? lang : defaultLocale
        const siteUrl =
          process.env.SITE_URL || 'https://www.whoismilesguo.info'
        const posts = await getFeedPosts({ data: { locale } })
        return new Response(buildFeed(posts, { siteUrl, locale }), {
          headers: {
            'content-type': 'application/xml; charset=utf-8',
            'cache-control': PAGE_CACHE_CONTROL,
          },
        })
      },
    },
  },
})
