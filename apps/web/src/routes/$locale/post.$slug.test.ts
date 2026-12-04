import { describe, expect, it, vi } from 'vitest'
import { isNotFound } from '@tanstack/react-router'

const getPostPage = vi.fn()
vi.mock('@/lib/content.functions', () => ({
  getPostPage: (...args: unknown[]) => getPostPage(...args),
}))
vi.mock('@/lib/image', () => ({
  urlFor: () => ({ url: () => 'https://cdn.example/x.jpg' }),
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

  it('returns the page data when found', async () => {
    const page = { post: { title: 'x' }, otherPosts: [] }
    getPostPage.mockResolvedValue(page)
    await expect(load('en', 'x')).resolves.toBe(page)
  })
})
