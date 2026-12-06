import { createFileRoute } from '@tanstack/react-router'
import { defaultLocale, isLocale } from '@nfsc/content'
import { cachedResponse } from '@/lib/cache'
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
        const posts = await getFeedPosts({ data: { locale } })
        return cachedResponse(
          buildFeed(posts, locale),
          'application/xml; charset=utf-8',
        )
      },
    },
  },
})
