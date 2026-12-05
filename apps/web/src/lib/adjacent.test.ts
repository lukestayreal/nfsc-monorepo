import { describe, expect, it } from 'vitest'
import { adjacentPosts } from './adjacent'

const p = (slug: string | null, publishedAt: string | null) => ({ slug, publishedAt })

describe('adjacentPosts', () => {
  // Query results arrive newest first; neighbours follow timeline order.
  const posts = [
    p('c', '2020-06-04T00:00:00Z'),
    p('b', '2017-04-19T00:00:00Z'),
    p(null, '2016-01-01T00:00:00Z'),
    p('a', '1989-06-04T00:00:00Z'),
    p('x', null),
  ]

  it('returns the earlier and later event', () => {
    const { previous, next } = adjacentPosts(posts, 'b')
    expect(previous?.slug).toBe('a')
    expect(next?.slug).toBe('c')
  })

  it('has no previous for the first event and no next for the last', () => {
    expect(adjacentPosts(posts, 'a').previous).toBeNull()
    expect(adjacentPosts(posts, 'c').next).toBeNull()
  })

  it('returns nulls for an unknown or undated slug', () => {
    expect(adjacentPosts(posts, 'nope')).toEqual({ previous: null, next: null })
    expect(adjacentPosts(posts, 'x')).toEqual({ previous: null, next: null })
  })

  it('does not mutate the input', () => {
    const copy = [...posts]
    adjacentPosts(posts, 'b')
    expect(posts).toEqual(copy)
  })
})
