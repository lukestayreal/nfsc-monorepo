import { describe, expect, it, vi } from 'vitest'
import { isNotFound } from '@tanstack/react-router'

const getPostPage = vi.fn()
vi.mock('@/lib/content.functions', () => ({
  getPostPage: (...args: unknown[]) => getPostPage(...args),
}))
vi.mock('@/lib/image', () => ({
  urlFor: () => ({ url: () => 'https://cdn.example/x.jpg' }),
  imageUrl: () => 'https://cdn.example/x.jpg',
}))

import { Route } from './post.$slug'

const load = (locale: string, slug: string) =>
  (Route.options.loader as (ctx: unknown) => Promise<unknown>)({
    params: { locale, slug },
  })

describe('post route loader', () => {
  it('throws notFound when the post does not exist', async () => {
    getPostPage.mockResolvedValue(null)
    const err = await load('zh', 'missing').catch((e) => e)
    expect(isNotFound(err)).toBe(true)
    expect(getPostPage).toHaveBeenCalledWith({
      data: { locale: 'zh', slug: 'missing' },
    })
  })

  it('head falls back to a not-found title with the locale description', () => {
    const head = (
      Route.options.head as (ctx: unknown) => { meta: Record<string, string>[] }
    )({ params: { locale: 'en', slug: 'x' }, loaderData: undefined })
    expect(head.meta[0]).toEqual({ title: 'Post not found' })
    expect(head.meta[1].name).toBe('description')
    expect(head.meta[1].content).toBeTruthy()
  })

  it('returns the page data when found', async () => {
    const page = { post: { title: 'x' }, otherPosts: [] }
    getPostPage.mockResolvedValue(page)
    await expect(load('en', 'x')).resolves.toBe(page)
  })
})
