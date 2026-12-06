import { describe, expect, it } from 'vitest'
import { fallbackLocale, isLocale, LocaleEnum, servedLocales } from './locales'

describe('isLocale', () => {
  it.each(['en', 'zh', 'zh-hant', 'ja', 'ko'])('accepts %s', (v) => {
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
    [LocaleEnum.ko, LocaleEnum.en],
  ])('%s -> %s', (l, expected) => {
    expect(fallbackLocale(l)).toBe(expected)
  })
})

describe('servedLocales', () => {
  it('serves every locale when en and zh exist', () => {
    expect(servedLocales(['en', 'zh'])).toEqual(['en', 'zh', 'zh-hant', 'ja', 'ko'])
  })
  it('serves ja and ko through the en fallback, zh-hant through zh', () => {
    expect(servedLocales(['en'])).toEqual(['en', 'ja', 'ko'])
    expect(servedLocales(['zh'])).toEqual(['zh', 'zh-hant'])
  })
  it('serves a ja-only post only in ja', () => {
    expect(servedLocales(['ja', null])).toEqual(['ja'])
  })
})
