import { Feed } from 'feed'
import { getTranslations } from 'next-intl/server'
import { getAllPosts } from '@/sanity/queries'
import {
  defaultLocale,
  LocaleEnum,
  locales,
} from '../../../constants/app.constants'

const FEED_SIZE = 100

// RSS feed of posts, one language per feed: /feed.xml (en) or /feed.xml?lang=zh
export async function GET(req: Request) {
  const requestUrl = new URL(req.url)
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || requestUrl.origin
  ).replace(/\/$/, '')

  const lang = requestUrl.searchParams.get('lang')
  const locale = locales.includes(lang as LocaleEnum)
    ? (lang as LocaleEnum)
    : defaultLocale

  const t = await getTranslations({ locale })
  const title = t('homePage.title')
  const feedUrl = `${siteUrl}/feed.xml${locale === defaultLocale ? '' : `?lang=${locale}`}`

  const feed = new Feed({
    title,
    description: t('metadata.description'),
    id: `${siteUrl}/${locale}`,
    link: `${siteUrl}/${locale}`,
    language: locale,
    image: `${siteUrl}/banner-${locale}.png`,
    favicon: `${siteUrl}/favicon.ico`,
    copyright: `All rights reserved ${new Date().getFullYear()}`,
    feedLinks: { rss2: feedUrl },
  })

  const posts = await getAllPosts(FEED_SIZE, locale)

  for (const post of posts) {
    if (!post.slug || !post.title) continue

    const url = `${siteUrl}/${locale}/post/${post.slug}`
    feed.addItem({
      title: post.title,
      id: url,
      link: url,
      description: post.excerpt ?? undefined,
      author: post.author?.name ? [{ name: post.author.name }] : undefined,
      date: post.publishedAt ? new Date(post.publishedAt) : new Date(0),
    })
  }

  return new Response(feed.rss2(), {
    status: 200,
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 's-maxage=3600, stale-while-revalidate',
    },
  })
}
