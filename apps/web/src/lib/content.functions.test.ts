import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ALL_POSTS_QUERY,
  CATEGORIES_QUERY,
  CATEGORY_POST,
  FEATURED_POSTS_QUERY,
  FEED_POSTS_QUERY,
  LocaleEnum,
  POST_PAGE_QUERY,
  SITEMAP_POSTS_QUERY,
} from '@nfsc/content'

// Without the Start plugin, model a server fn as: validate `data`, then call
// the handler with it (what the RPC/SSR runtime does).
type Schema = { parse: (v: unknown) => unknown }
type Handler = (ctx: { data: unknown }) => unknown
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => {
    let schema: Schema | undefined
    const builder = {
      validator(s: Schema) {
        schema = s
        return builder
      },
      handler:
        (fn: Handler) =>
        async (opts: { data?: unknown } = {}) =>
          fn({ data: schema ? schema.parse(opts.data) : opts.data }),
    }
    return builder
  },
}))

const fetch = vi.fn()
vi.mock('./sanity.server', () => ({
  sanityClient: { fetch: (...args: unknown[]) => fetch(...args) },
}))
const forLocale = vi.fn((_locale: string, data: unknown) => data)
vi.mock('./hant.server', () => ({
  forLocale: (locale: string, data: unknown) => forLocale(locale, data),
}))
const cacheRpcResponse = vi.fn()
vi.mock('./rpc-cache.server', () => ({
  cacheRpcResponse: () => cacheRpcResponse(),
}))

import {
  getAboutMilesData,
  getFeedPosts,
  getPostPage,
  getSitemapPosts,
  getTimelineData,
} from './content.functions'
import { FEATURED_COUNT, LATEST_COUNT } from './about'

const post = (slug: string | null) => ({
  slug,
  title: slug,
  publishedAt: null,
})

/** Respond to each GROQ query with a fixed result. */
const respond = (results: Map<string, unknown>) =>
  fetch.mockImplementation((query: string) =>
    Promise.resolve(results.get(query)),
  )

beforeEach(() => {
  fetch.mockReset()
  forLocale.mockClear()
  cacheRpcResponse.mockClear()
})

describe('localized queries', () => {
  it.each([
    [LocaleEnum.en, LocaleEnum.en],
    [LocaleEnum.zh, LocaleEnum.zh],
    [LocaleEnum.zhHant, LocaleEnum.zh],
    [LocaleEnum.ja, LocaleEnum.en],
    [LocaleEnum.ko, LocaleEnum.en],
    [LocaleEnum.es, LocaleEnum.en],
  ])('%s queries with fallback %s', async (locale, fallback) => {
    fetch.mockResolvedValue([])
    await getFeedPosts({ data: { locale } })
    expect(fetch).toHaveBeenCalledWith(FEED_POSTS_QUERY, {
      language: locale,
      fallback,
    })
  })

  it('rejects an unsupported locale before querying', async () => {
    await expect(
      getFeedPosts({ data: { locale: 'fr' as LocaleEnum } }),
    ).rejects.toThrow()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('passes results through forLocale (Traditional conversion)', async () => {
    const posts = [post('a')]
    fetch.mockResolvedValue(posts)
    await getFeedPosts({ data: { locale: LocaleEnum.zhHant } })
    expect(forLocale).toHaveBeenCalledWith('zh-hant', posts)
  })
})

describe('getTimelineData', () => {
  it('lists the latest 100 posts without a category', async () => {
    const posts = [post('a')]
    const categories = [{ slug: 'c' }]
    respond(
      new Map<string, unknown>([
        [ALL_POSTS_QUERY, posts],
        [CATEGORIES_QUERY, categories],
      ]),
    )
    const result = await getTimelineData({ data: { locale: LocaleEnum.en } })
    expect(fetch).toHaveBeenCalledWith(ALL_POSTS_QUERY, {
      quantity: 100,
      language: 'en',
      fallback: 'en',
    })
    expect(fetch).not.toHaveBeenCalledWith(CATEGORY_POST, expect.anything())
    expect(result).toEqual({ posts, categories })
    expect(cacheRpcResponse).toHaveBeenCalledOnce()
  })

  it('queries one category when filtered', async () => {
    respond(
      new Map<string, unknown>([
        [CATEGORY_POST, []],
        [CATEGORIES_QUERY, []],
      ]),
    )
    await getTimelineData({
      data: { locale: LocaleEnum.ja, category: 'protests' },
    })
    expect(fetch).toHaveBeenCalledWith(CATEGORY_POST, {
      categorySlug: 'protests',
      language: 'ja',
      fallback: 'en',
    })
    expect(fetch).not.toHaveBeenCalledWith(ALL_POSTS_QUERY, expect.anything())
  })
})

describe('getPostPage', () => {
  it('returns null for a missing post without caching', async () => {
    fetch.mockResolvedValue(null)
    await expect(
      getPostPage({ data: { locale: LocaleEnum.en, slug: 'missing' } }),
    ).resolves.toBeNull()
    expect(fetch).toHaveBeenCalledWith(POST_PAGE_QUERY, {
      slug: 'missing',
      language: 'en',
      fallback: 'en',
    })
    expect(cacheRpcResponse).not.toHaveBeenCalled()
  })

  it('rejects an empty slug', async () => {
    await expect(
      getPostPage({ data: { locale: LocaleEnum.en, slug: '' } }),
    ).rejects.toThrow()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('splits out neighbours and drops them from related (max 3)', async () => {
    const previous = post('prev')
    const next = post('next')
    fetch.mockResolvedValue({
      slug: 'current',
      title: 'Current',
      previous,
      next,
      related: [
        post('prev'),
        post('r1'),
        post('next'),
        post('r2'),
        post('r3'),
        post('r4'),
      ],
      relatedCategory: 'cat',
    })
    const result = await getPostPage({
      data: { locale: LocaleEnum.en, slug: 'current' },
    })
    expect(result).toEqual({
      post: { slug: 'current', title: 'Current' },
      previous,
      next,
      related: [post('r1'), post('r2'), post('r3')],
      relatedCategory: 'cat',
    })
    expect(cacheRpcResponse).toHaveBeenCalledOnce()
  })

  it('keeps related posts when there are no neighbours', async () => {
    fetch.mockResolvedValue({
      slug: 'only',
      previous: null,
      next: null,
      related: [post('r1'), post('r2')],
      relatedCategory: null,
    })
    const result = (await getPostPage({
      data: { locale: LocaleEnum.en, slug: 'only' },
    })) as { related: unknown[] }
    expect(result.related).toEqual([post('r1'), post('r2')])
  })
})

describe('getAboutMilesData', () => {
  it('over-fetches latest and removes the featured posts', async () => {
    const featured = [post('f1'), post('f2')]
    const latest = [post('f1'), post('l1'), post('f2'), post('l2')]
    respond(
      new Map<string, unknown>([
        [FEATURED_POSTS_QUERY, featured],
        [ALL_POSTS_QUERY, latest],
      ]),
    )
    const result = await getAboutMilesData({ data: { locale: LocaleEnum.ko } })
    expect(fetch).toHaveBeenCalledWith(FEATURED_POSTS_QUERY, {
      quantity: FEATURED_COUNT,
      language: 'ko',
      fallback: 'en',
    })
    expect(fetch).toHaveBeenCalledWith(ALL_POSTS_QUERY, {
      quantity: LATEST_COUNT + FEATURED_COUNT,
      language: 'ko',
      fallback: 'en',
    })
    expect(result).toEqual({
      featuredPosts: featured,
      posts: [post('l1'), post('l2')],
    })
  })
})

describe('getSitemapPosts', () => {
  it('fetches every post without locale params or conversion', async () => {
    const rows = [{ slug: 'a', language: 'zh' }]
    fetch.mockResolvedValue(rows)
    await expect(getSitemapPosts()).resolves.toBe(rows)
    expect(fetch).toHaveBeenCalledWith(SITEMAP_POSTS_QUERY)
    expect(forLocale).not.toHaveBeenCalled()
  })
})
