import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import {
  ALL_POSTS_QUERY,
  CATEGORIES_QUERY,
  CATEGORY_POST,
  CATEGORY_QUERY,
  FEATURED_POSTS_QUERY,
  FEED_POSTS_QUERY,
  GET_OTHERS_POSTS_QUERY,
  POST_QUERY,
  type ALL_POSTS_QUERYResult,
  type CATEGORIES_QUERYResult,
  type CATEGORY_POSTResult,
  type CATEGORY_QUERYResult,
  type FEATURED_POSTS_QUERYResult,
  type FEED_POSTS_QUERYResult,
  type GET_OTHERS_POSTS_QUERYResult,
  type POST_QUERYResult,
} from '@nfsc/content'
// Server-only module: only referenced inside handlers (stripped from the client).
import { sanityClient } from './sanity.server'

// Typegen marks Sanity asset `media` as `unknown`, which fails TanStack's
// serializability check. Narrow `unknown` to `null` at the server-fn boundary.
type Serializable<T> = unknown extends T
  ? null
  : T extends readonly (infer U)[]
    ? Serializable<U>[]
    : T extends object
      ? { [K in keyof T]: Serializable<T[K]> }
      : T

const localeSchema = z.enum(['en', 'zh'])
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
            language: locale,
          })
        : sanityClient.fetch<Serializable<ALL_POSTS_QUERYResult>>(
            ALL_POSTS_QUERY,
            {
              quantity: 100,
              language: locale,
            },
          ),
      sanityClient.fetch<Serializable<CATEGORIES_QUERYResult>>(
        CATEGORIES_QUERY,
        { language: locale },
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
        language: locale,
      },
    )
    if (!post) return null
    const otherPosts = await sanityClient.fetch<
      Serializable<GET_OTHERS_POSTS_QUERYResult>
    >(GET_OTHERS_POSTS_QUERY, {
      currentSlug: slug,
      quantity: 3,
      language: locale,
    })
    return { post, otherPosts }
  })

export const getCategoryPage = createServerFn({ method: 'GET' })
  .validator(z.object({ locale: localeSchema, slug: z.string().min(1) }))
  .handler(async ({ data }) => {
    const { locale, slug } = data
    const [category, posts, categories] = await Promise.all([
      sanityClient.fetch<Serializable<CATEGORY_QUERYResult>>(CATEGORY_QUERY, {
        slug,
        language: locale,
      }),
      sanityClient.fetch<Serializable<CATEGORY_POSTResult>>(CATEGORY_POST, {
        categorySlug: slug,
        language: locale,
      }),
      sanityClient.fetch<Serializable<CATEGORIES_QUERYResult>>(
        CATEGORIES_QUERY,
        { language: locale },
      ),
    ])
    return { category, posts, categories }
  })

// Mirrors the old about-miles page: featured posts (3), latest posts (5), categories.
export const getAboutMilesData = createServerFn({ method: 'GET' })
  .validator(localeInput)
  .handler(async ({ data }) => {
    const { locale } = data
    const [featuredPosts, posts, categories] = await Promise.all([
      sanityClient.fetch<Serializable<FEATURED_POSTS_QUERYResult>>(
        FEATURED_POSTS_QUERY,
        {
          quantity: 3,
          language: locale,
        },
      ),
      sanityClient.fetch<Serializable<ALL_POSTS_QUERYResult>>(ALL_POSTS_QUERY, {
        quantity: 5,
        language: locale,
      }),
      sanityClient.fetch<Serializable<CATEGORIES_QUERYResult>>(
        CATEGORIES_QUERY,
        { language: locale },
      ),
    ])
    return { featuredPosts, posts, categories }
  })

export const getFeedPosts = createServerFn({ method: 'GET' })
  .validator(localeInput)
  .handler(async ({ data }) =>
    sanityClient.fetch<Serializable<FEED_POSTS_QUERYResult>>(FEED_POSTS_QUERY, {
      language: data.locale,
    }),
  )
