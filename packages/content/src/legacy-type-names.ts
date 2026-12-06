// Typegen (sanity 6) names query results `FOO_QUERY_RESULT`; the old Next app used
// `FOO_QUERYResult`. Aliases keep the old names importable from `@nfsc/content`.
import type {
  ALL_POSTS_QUERY_RESULT,
  CATEGORIES_QUERY_RESULT,
  CATEGORY_POST_RESULT,
  CATEGORY_QUERY_RESULT,
  FEATURED_POSTS_QUERY_RESULT,
  FEED_POSTS_QUERY_RESULT,
  GET_OTHERS_POSTS_QUERY_RESULT,
  POST_PAGE_QUERY_RESULT,
} from './types'

// The post itself, without the page's neighbour fields.
export type POST_QUERYResult = Omit<
  NonNullable<POST_PAGE_QUERY_RESULT>,
  'relatedCategory' | 'previous' | 'next' | 'related'
> | null
export type CATEGORIES_QUERYResult = CATEGORIES_QUERY_RESULT
export type CATEGORY_QUERYResult = CATEGORY_QUERY_RESULT
export type FEATURED_POSTS_QUERYResult = FEATURED_POSTS_QUERY_RESULT
export type ALL_POSTS_QUERYResult = ALL_POSTS_QUERY_RESULT
export type CATEGORY_POSTResult = CATEGORY_POST_RESULT
export type GET_OTHERS_POSTS_QUERYResult = GET_OTHERS_POSTS_QUERY_RESULT
export type FEED_POSTS_QUERYResult = FEED_POSTS_QUERY_RESULT
