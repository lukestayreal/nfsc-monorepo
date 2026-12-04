import { describe, expect, it } from 'vitest'
import { homeSearchSchema, validateHomeSearch } from './home-search'

describe('homeSearchSchema', () => {
  it('defaults order to asc', () => {
    expect(homeSearchSchema.parse({})).toEqual({ order: 'asc' })
  })
  it('keeps valid values', () => {
    expect(homeSearchSchema.parse({ order: 'desc', category: 'x' })).toEqual({
      order: 'desc',
      category: 'x',
    })
  })
  it('falls back to asc for invalid order', () => {
    expect(homeSearchSchema.parse({ order: 'DESC' })).toEqual({ order: 'asc' })
    expect(homeSearchSchema.parse({ order: '' })).toEqual({ order: 'asc' })
  })
  it('treats empty category as absent', () => {
    expect(homeSearchSchema.parse({ category: '' })).toEqual({ order: 'asc' })
  })
})

describe('validateHomeSearch', () => {
  // The router redirects to the canonical URL whenever validated search
  // differs from the request, so a missing `order` must stay missing.
  it('does not add order when the URL had none', () => {
    expect(validateHomeSearch({})).toEqual({})
    expect('order' in validateHomeSearch({})).toBe(false)
    expect(validateHomeSearch({ category: 'x' })).toEqual({ category: 'x' })
  })
  it('keeps and normalises supplied values', () => {
    expect(validateHomeSearch({ order: 'desc', category: 'x' })).toEqual({
      order: 'desc',
      category: 'x',
    })
    expect(validateHomeSearch({ order: 'DESC' })).toEqual({ order: 'asc' })
    expect(validateHomeSearch({ category: '' })).toEqual({})
  })
})

describe('non-string category (router JSON-parses search values)', () => {
  it('coerces numbers and booleans to strings', () => {
    expect(homeSearchSchema.parse({ category: 2024 })).toEqual({
      category: '2024',
      order: 'asc',
    })
    expect(validateHomeSearch({ category: 2024 })).toEqual({ category: '2024' })
    expect(validateHomeSearch({ category: true })).toEqual({ category: 'true' })
    expect(validateHomeSearch({ category: null })).toEqual({})
  })
})
