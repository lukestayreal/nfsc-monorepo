import { describe, expect, it } from 'vitest'
import { groupPostsByYear } from './timeline'

const post = (
  slug: string,
  publishedAt: string | null,
  timeZone?: string | null,
) => ({ slug, publishedAt, timeZone })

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

  it("uses the year in the event's own time zone", () => {
    // 01:00 on 1 Jan in Beijing, still 31 Dec in UTC.
    const beijing = post('beijing', '2020-12-31T17:00:00Z', 'beijing')
    expect(shape(groupPostsByYear([beijing], 'asc'))).toEqual([
      [2021, ['beijing']],
    ])
    // 22:00 on 31 Dec in New York, already 1 Jan in UTC.
    const newYork = post('new-york', '2021-01-01T03:00:00Z', 'newYork')
    expect(shape(groupPostsByYear([newYork], 'asc'))).toEqual([
      [2020, ['new-york']],
    ])
  })

  it('falls back to UTC for an unknown time zone', () => {
    expect(
      shape(
        groupPostsByYear([post('x', '2020-12-31T17:00:00Z', 'mars')], 'asc'),
      ),
    ).toEqual([[2020, ['x']]])
  })

  it('treats a date-only value as that UTC day', () => {
    expect(shape(groupPostsByYear([post('x', '2022-01-01')], 'asc'))).toEqual([
      [2022, ['x']],
    ])
  })
})
