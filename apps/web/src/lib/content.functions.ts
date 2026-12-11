import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import {
  ALL_POSTS_QUERY,
  CATEGORIES_QUERY,
  CATEGORY_POST,
  FEATURED_POSTS_QUERY,
  FEED_POSTS_QUERY,
  FIRST_CATEGORY,
  LocaleEnum,
  fallbackLocale,
  POST_COUNT_QUERY,
  POST_PAGE_QUERY,
  SITEMAP_POSTS_QUERY,
  type ALL_POSTS_QUERY_RESULT,
  type CATEGORIES_QUERY_RESULT,
  type CATEGORY_POST_RESULT,
  type FEATURED_POSTS_QUERY_RESULT,
  type FEED_POSTS_QUERY_RESULT,
  type POST_COUNT_QUERY_RESULT,
  type POST_PAGE_QUERY_RESULT,
  type SITEMAP_POSTS_QUERY_RESULT,
} from '@nfsc/content'
// Server-only modules: only reached from handlers (stripped from the client).
import { sanityClient } from './sanity.server'
import { forLocale } from './hant.server'
import { cacheRpcResponse } from './rpc-cache.server'
import {
  FEATURED_COUNT,
  LATEST_COUNT,
  latestExcludingFeatured,
} from './about'

// Typegen marks Sanity asset `media` as `unknown`, which fails TanStack's
// serializability check. Narrow `unknown` to `null` at the server-fn boundary.
type Serializable<T> = unknown extends T
  ? null
  : T extends readonly (infer U)[]
    ? Serializable<U>[]
    : T extends object
      ? { [K in keyof T]: Serializable<T[K]> }
      : T

const localeSchema = z.enum(LocaleEnum)
const localeInput = z.object({ locale: localeSchema })

/**
 * Fetch a localized query. GROQ params: posts without a version in
 * `language` show their `fallback` one.
 */
const fetchLocalized = <T>(
  query: string,
  locale: LocaleEnum,
  params: Record<string, unknown> = {},
) =>
  sanityClient.fetch<Serializable<T>>(query, {
    ...params,
    language: locale,
    fallback: fallbackLocale(locale),
  })

export const getTimelineData = createServerFn({ method: 'GET' })
  .validator(
    z.object({ locale: localeSchema, category: z.string().optional() }),
  )
  .handler(async ({ data: { locale, category } }) => {
    // No "All" view: without a category the timeline opens on FIRST_CATEGORY.
    const fetchPosts = (categorySlug: string) =>
      fetchLocalized<CATEGORY_POST_RESULT>(CATEGORY_POST, locale, {
        categorySlug,
      })
    const active = category ?? FIRST_CATEGORY
    let [posts, categories, total] = await Promise.all([
      fetchPosts(active),
      fetchLocalized<CATEGORIES_QUERY_RESULT>(CATEGORIES_QUERY, locale, {
        first: FIRST_CATEGORY,
      }),
      fetchLocalized<POST_COUNT_QUERY_RESULT>(POST_COUNT_QUERY, locale),
    ])
    // FIRST_CATEGORY renamed or emptied: open on whichever comes first.
    let activeCategory = active
    const fallback = categories[0]?.slug
    if (!category && fallback && !categories.some((c) => c.slug === active)) {
      activeCategory = fallback
      posts = await fetchPosts(fallback)
    }
    cacheRpcResponse()
    return forLocale(locale, { posts, categories, activeCategory, total })
  })

export const getPostPage = createServerFn({ method: 'GET' })
  .validator(z.object({ locale: localeSchema, slug: z.string().min(1) }))
  .handler(async ({ data: { locale, slug } }) => {
    // One round trip: the post and its previous/next/related.
    const page = await fetchLocalized<POST_PAGE_QUERY_RESULT>(
      POST_PAGE_QUERY,
      locale,
      { slug },
    )
    if (!page) return null
    const { previous, next, related, relatedCategory, ...post } = page
    // Same-category posts not already offered as previous/next.
    const neighbours = new Set([previous?.slug, next?.slug])
    cacheRpcResponse()
    return forLocale(locale, {
      post,
      previous,
      next,
      related: related.filter((p) => !neighbours.has(p.slug)).slice(0, 3),
      relatedCategory,
    })
  })

// About page: featured posts and the latest posts that aren't featured.
// Latest is over-fetched by FEATURED_COUNT (in parallel) so LATEST_COUNT
// remain after dropping the featured ones.
export const getAboutMilesData = createServerFn({ method: 'GET' })
  .validator(localeInput)
  .handler(async ({ data: { locale } }) => {
    const [featuredPosts, latest] = await Promise.all([
      fetchLocalized<FEATURED_POSTS_QUERY_RESULT>(FEATURED_POSTS_QUERY, locale, {
        quantity: FEATURED_COUNT,
      }),
      fetchLocalized<ALL_POSTS_QUERY_RESULT>(ALL_POSTS_QUERY, locale, {
        quantity: LATEST_COUNT + FEATURED_COUNT,
      }),
    ])
    const posts = latestExcludingFeatured(latest, featuredPosts)
    cacheRpcResponse()
    return forLocale(locale, { featuredPosts, posts })
  })

export const getFeedPosts = createServerFn({ method: 'GET' })
  .validator(localeInput)
  .handler(async ({ data: { locale } }) =>
    forLocale(
      locale,
      await fetchLocalized<FEED_POSTS_QUERY_RESULT>(FEED_POSTS_QUERY, locale),
    ),
  )

// Every post slug and language, for /sitemap.xml (not locale-filtered, no
// Traditional conversion: only slugs and language codes are used).
export const getSitemapPosts = createServerFn({ method: 'GET' }).handler(() =>
  sanityClient.fetch<SITEMAP_POSTS_QUERY_RESULT>(SITEMAP_POSTS_QUERY),
)
