import { describe, expect, it } from 'vitest'
import { isLocale } from './locales'

describe('isLocale', () => {
  it.each(['en', 'zh'])('accepts %s', (v) => {
    expect(isLocale(v)).toBe(true)
  })
  it.each(['fr', '', undefined])('rejects %s', (v) => {
    expect(isLocale(v)).toBe(false)
  })
})
