import { describe, expect, it } from 'vitest'
import { fallbackLocale, isLocale, LocaleEnum } from './locales'

describe('isLocale', () => {
  it.each(['en', 'zh', 'zh-hant', 'ja'])('accepts %s', (v) => {
    expect(isLocale(v)).toBe(true)
  })
  it.each(['fr', 'zh-Hant', 'zh-tw', '', undefined])('rejects %s', (v) => {
    expect(isLocale(v)).toBe(false)
  })
})

describe('fallbackLocale', () => {
  it.each([
    [LocaleEnum.zhHant, LocaleEnum.zh],
    [LocaleEnum.zh, LocaleEnum.zh],
    [LocaleEnum.en, LocaleEnum.en],
    [LocaleEnum.ja, LocaleEnum.en],
  ])('%s -> %s', (l, expected) => {
    expect(fallbackLocale(l)).toBe(expected)
  })
})
