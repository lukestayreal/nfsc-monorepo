import { describe, expect, it } from 'vitest'
import { parseHomeSearch } from './home-search'

describe('parseHomeSearch', () => {
  // The router redirects to the canonical URL whenever validated search
  // differs from the request, so a missing `order` must stay missing.
  it('does not add order when the URL had none', () => {
    expect(parseHomeSearch({})).toEqual({})
    expect('order' in parseHomeSearch({})).toBe(false)
    expect(parseHomeSearch({ category: 'x' })).toEqual({ category: 'x' })
  })
  it('keeps and normalises supplied values', () => {
    expect(parseHomeSearch({ order: 'desc', category: 'x' })).toEqual({
      order: 'desc',
      category: 'x',
    })
    expect(parseHomeSearch({ order: 'DESC' })).toEqual({ order: 'asc' })
    expect(parseHomeSearch({ order: '' })).toEqual({ order: 'asc' })
    expect(parseHomeSearch({ category: '' })).toEqual({})
  })
})

describe('non-string category (router JSON-parses search values)', () => {
  it('coerces numbers and booleans to strings', () => {
    expect(parseHomeSearch({ category: 2024 })).toEqual({ category: '2024' })
    expect(parseHomeSearch({ category: true })).toEqual({ category: 'true' })
    expect(parseHomeSearch({ category: null })).toEqual({})
  })
})
