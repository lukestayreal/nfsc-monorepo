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
  POST_QUERY,
  type ALL_POSTS_QUERYResult,
  type CATEGORIES_QUERYResult,
  type CATEGORY_POSTResult,
  type FEATURED_POSTS_QUERYResult,
  type FEED_POSTS_QUERYResult,
  type GET_OTHERS_POSTS_QUERYResult,
  type POST_QUERYResult,
} from '@nfsc/content'
// Server-only module: only referenced inside handlers (stripped from the client).
import { sanityClient } from './sanity.server'
import { adjacentPosts } from './adjacent'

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
    return { posts, categories }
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
    const [allPosts, categoryPosts] = await Promise.all([
      sanityClient.fetch<Serializable<ALL_POSTS_QUERYResult>>(ALL_POSTS_QUERY, {
        quantity: 1000,
        ...langParams(locale),
      }),
      categorySlug
        ? sanityClient.fetch<Serializable<CATEGORY_POSTResult>>(CATEGORY_POST, {
            categorySlug,
            ...langParams(locale),
          })
        : Promise.resolve([] as Serializable<CATEGORY_POSTResult>),
    ])
    const brief = (p: { slug: string | null; title: string | null; publishedAt: string | null } | null) =>
      p ? { slug: p.slug, title: p.title, publishedAt: p.publishedAt } : null
    const { previous, next } = adjacentPosts(allPosts, slug)
    const neighbours = new Set([previous?.slug, next?.slug])
    // Same-category posts not already offered as previous/next.
    const related = categoryPosts
      .filter((p) => p.slug && p.slug !== slug && !neighbours.has(p.slug))
      .slice(0, 3)
      .map(brief)
    return {
      post,
      previous: brief(previous),
      next: brief(next),
      related,
      relatedCategory: categorySlug,
    }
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
    return { featuredPosts, posts }
  })

export const getFeedPosts = createServerFn({ method: 'GET' })
  .validator(localeInput)
  .handler(async ({ data }) =>
    sanityClient.fetch<Serializable<FEED_POSTS_QUERYResult>>(FEED_POSTS_QUERY, {
      ...langParams(data.locale),
    }),
  )
