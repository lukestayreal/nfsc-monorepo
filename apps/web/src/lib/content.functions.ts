import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import {
  ALL_POSTS_QUERY,
  CATEGORIES_QUERY,
  CATEGORY_POST,
  FEATURED_POSTS_QUERY,
  FEED_POSTS_QUERY,
  GET_OTHERS_POSTS_QUERY,
  LocaleEnum,
  fallbackLocale,
  POST_NEIGHBOURS_QUERY,
  POST_QUERY,
  SITEMAP_POSTS_QUERY,
  type ALL_POSTS_QUERYResult,
  type CATEGORIES_QUERYResult,
  type CATEGORY_POSTResult,
  type FEATURED_POSTS_QUERYResult,
  type FEED_POSTS_QUERYResult,
  type GET_OTHERS_POSTS_QUERYResult,
  type POST_NEIGHBOURS_QUERY_RESULT,
  type POST_QUERYResult,
  type SITEMAP_POSTS_QUERY_RESULT,
} from '@nfsc/content'
// Server-only module: only referenced inside handlers (stripped from the client).
import { sanityClient } from './sanity.server'
import { forLocale } from './hant.server'
import { cacheRpcResponse } from './rpc-cache.server'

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

// GROQ params: posts without a version in `language` show their `fallback` one.
const langParams = (locale: LocaleEnum) => ({
  language: locale,
  fallback: fallbackLocale(locale),
})
const localeInput = z.object({ locale: localeSchema })

export const getTimelineData = createServerFn({ method: 'GET' })
  .validator(
    z.object({ locale: localeSchema, category: z.string().optional() }),
  )
  .handler(async ({ data }) => {
    const { locale, category } = data
    const [posts, categories] = await Promise.all([
      category
        ? sanityClient.fetch<Serializable<CATEGORY_POSTResult>>(CATEGORY_POST, {
            categorySlug: category,
            ...langParams(locale),
          })
        : sanityClient.fetch<Serializable<ALL_POSTS_QUERYResult>>(
            ALL_POSTS_QUERY,
            {
              quantity: 100,
              ...langParams(locale),
            },
          ),
      sanityClient.fetch<Serializable<CATEGORIES_QUERYResult>>(
        CATEGORIES_QUERY,
        langParams(locale),
      ),
    ])
    cacheRpcResponse()
    return forLocale(locale, { posts, categories })
  })

export const getPostPage = createServerFn({ method: 'GET' })
  .validator(z.object({ locale: localeSchema, slug: z.string().min(1) }))
  .handler(async ({ data }) => {
    const { locale, slug } = data
    const post = await sanityClient.fetch<Serializable<POST_QUERYResult>>(
      POST_QUERY,
      {
        slug,
        ...langParams(locale),
      },
    )
    if (!post) return null
    const categorySlug = post.categories?.find((c) => c?.slug)?.slug ?? null
    const { previous, next, related } = await sanityClient.fetch<
      Serializable<POST_NEIGHBOURS_QUERY_RESULT>
    >(POST_NEIGHBOURS_QUERY, {
      slug,
      id: post._id,
      publishedAt: post.publishedAt,
      categorySlug,
      ...langParams(locale),
    })
    // Same-category posts not already offered as previous/next.
    const neighbours = new Set([previous?.slug, next?.slug])
    cacheRpcResponse()
    return forLocale(locale, {
      post,
      previous,
      next,
      related: related.filter((p) => !neighbours.has(p.slug)).slice(0, 3),
      relatedCategory: categorySlug,
    })
  })

// About page: featured posts (3) and latest posts (5).
export const getAboutMilesData = createServerFn({ method: 'GET' })
  .validator(localeInput)
  .handler(async ({ data }) => {
    const { locale } = data
    const [featuredPosts, posts] = await Promise.all([
      sanityClient.fetch<Serializable<FEATURED_POSTS_QUERYResult>>(
        FEATURED_POSTS_QUERY,
        {
          quantity: 3,
          ...langParams(locale),
        },
      ),
      sanityClient.fetch<Serializable<ALL_POSTS_QUERYResult>>(ALL_POSTS_QUERY, {
        quantity: 5,
        ...langParams(locale),
      }),
    ])
    cacheRpcResponse()
    return forLocale(locale, { featuredPosts, posts })
  })

export const getFeedPosts = createServerFn({ method: 'GET' })
  .validator(localeInput)
  .handler(async ({ data }) =>
    forLocale(
      data.locale,
      await sanityClient.fetch<Serializable<FEED_POSTS_QUERYResult>>(
        FEED_POSTS_QUERY,
        langParams(data.locale),
      ),
    ),
  )

// Every post slug and language, for /sitemap.xml (not locale-filtered, no
// Traditional conversion: only slugs and language codes are used).
export const getSitemapPosts = createServerFn({ method: 'GET' }).handler(() =>
  sanityClient.fetch<SITEMAP_POSTS_QUERY_RESULT>(SITEMAP_POSTS_QUERY),
)
