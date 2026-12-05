import { describe, expect, it } from 'vitest'
import { isRedirect } from '@tanstack/react-router'
import { Route } from './category.$slug'

const beforeLoad = (params: Record<string, string>) => {
  try {
    ;(Route.options.beforeLoad as (ctx: unknown) => void)({ params })
  } catch (e) {
    return e
  }
  return undefined
}

describe('category route', () => {
  it('301-redirects to the timeline filtered by the category', () => {
    const r = beforeLoad({ locale: 'zh', slug: 'whistleblower-movement' })
    expect(isRedirect(r)).toBe(true)
    const { options } = r as {
      options: { to: string; params: unknown; search: unknown; statusCode: number }
    }
    expect(options.to).toBe('/$locale')
    expect(options.params).toEqual({ locale: 'zh' })
    expect(options.search).toEqual({ category: 'whistleblower-movement' })
    expect(options.statusCode).toBe(301)
  })
})
