import { describe, expect, it } from 'vitest'
import { latestExcludingFeatured } from './about'

const post = (slug: string | null) => ({ slug, title: slug })

describe('latestExcludingFeatured', () => {
  it('drops featured posts and still returns up to the limit, newest first', () => {
    const latest = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(post)
    const featured = ['a', 'c', 'e'].map(post)
    expect(
      latestExcludingFeatured(latest, featured, 5).map((p) => p.slug),
    ).toEqual(['b', 'd', 'f', 'g', 'h'])
  })

  it('caps at the limit when nothing is featured', () => {
    const latest = ['a', 'b', 'c', 'd', 'e', 'f'].map(post)
    expect(latestExcludingFeatured(latest, [], 5).map((p) => p.slug)).toEqual([
      'a',
      'b',
      'c',
      'd',
      'e',
    ])
  })

  it('returns fewer when there are not enough other posts', () => {
    const latest = ['a', 'b', 'c'].map(post)
    expect(
      latestExcludingFeatured(latest, [post('b')], 5).map((p) => p.slug),
    ).toEqual(['a', 'c'])
  })
})
