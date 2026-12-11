import { describe, expect, it } from 'vitest'
import { groupPostsByYear } from './timeline'

const post = (slug: string, publishedAt: string | null) => ({
  slug,
  publishedAt,
})

const shape = <T extends { slug: string }>(
  groups: { year: number; posts: T[] }[],
) => groups.map((g) => [g.year, g.posts.map((p) => p.slug)])

describe('groupPostsByYear', () => {
  const posts = [
    post('b', '2021-06-01T00:00:00Z'),
    post('a', '2020-03-01T00:00:00Z'),
    post('c', '2021-01-15T00:00:00Z'),
    post('d', '2023-12-31T12:00:00Z'),
  ]

  it('groups oldest first for asc', () => {
    expect(shape(groupPostsByYear(posts, 'asc'))).toEqual([
      [2020, ['a']],
      [2021, ['c', 'b']],
      [2023, ['d']],
    ])
  })

  it('groups newest first for desc', () => {
    expect(shape(groupPostsByYear(posts, 'desc'))).toEqual([
      [2023, ['d']],
      [2021, ['b', 'c']],
      [2020, ['a']],
    ])
  })

  it('does not mutate the input', () => {
    const copy = [...posts]
    groupPostsByYear(posts, 'asc')
    expect(posts).toEqual(copy)
  })

  it('returns no groups for no posts', () => {
    expect(groupPostsByYear([], 'desc')).toEqual([])
  })

  // Tests run in America/Los_Angeles: local time would put these in the
  // previous year. The site calendar is UTC.
  it('uses the UTC year at a year boundary', () => {
    const edge = [
      post('new-year', '2021-01-01T03:00:00Z'),
      post('eve', '2020-12-31T23:00:00Z'),
    ]
    expect(shape(groupPostsByYear(edge, 'asc'))).toEqual([
      [2020, ['eve']],
      [2021, ['new-year']],
    ])
  })

  it('treats a date-only value as that UTC day', () => {
    expect(shape(groupPostsByYear([post('x', '2022-01-01')], 'asc'))).toEqual([
      [2022, ['x']],
    ])
  })
})
