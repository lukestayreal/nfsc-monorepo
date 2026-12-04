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
} from '@nfsc/content'
// Server-only module: only referenced inside handlers (stripped from the client).
import { sanityClient } from './sanity.server'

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
        ? sanityClient.fetch(CATEGORY_POST, {
            categorySlug: category,
            language: locale,
          })
        : sanityClient.fetch(ALL_POSTS_QUERY, {
            quantity: 100,
            language: locale,
          }),
      sanityClient.fetch(CATEGORIES_QUERY, { language: locale }),
    ])
    return { posts, categories }
  })

export const getPostPage = createServerFn({ method: 'GET' })
  .validator(z.object({ locale: localeSchema, slug: z.string().min(1) }))
  .handler(async ({ data }) => {
    const { locale, slug } = data
    const post = await sanityClient.fetch(POST_QUERY, {
      slug,
      language: locale,
    })
    if (!post) return null
    const otherPosts = await sanityClient.fetch(GET_OTHERS_POSTS_QUERY, {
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
      sanityClient.fetch(CATEGORY_QUERY, { slug, language: locale }),
      sanityClient.fetch(CATEGORY_POST, {
        categorySlug: slug,
        language: locale,
      }),
      sanityClient.fetch(CATEGORIES_QUERY, { language: locale }),
    ])
    return { category, posts, categories }
  })

// Mirrors the old about-miles page: featured posts (3), latest posts (5), categories.
export const getAboutMilesData = createServerFn({ method: 'GET' })
  .validator(localeInput)
  .handler(async ({ data }) => {
    const { locale } = data
    const [featuredPosts, posts, categories] = await Promise.all([
      sanityClient.fetch(FEATURED_POSTS_QUERY, {
        quantity: 3,
        language: locale,
      }),
      sanityClient.fetch(ALL_POSTS_QUERY, { quantity: 5, language: locale }),
      sanityClient.fetch(CATEGORIES_QUERY, { language: locale }),
    ])
    return { featuredPosts, posts, categories }
  })

export const getFeedPosts = createServerFn({ method: 'GET' })
  .validator(localeInput)
  .handler(async ({ data }) =>
    sanityClient.fetch(FEED_POSTS_QUERY, { language: data.locale }),
  )
