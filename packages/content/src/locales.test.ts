import { describe, expect, it } from 'vitest'
import {
  fallbackLocale,
  isLocale,
  LocaleEnum,
  servedLocales,
  toLocale,
} from './locales'

describe('isLocale', () => {
  it.each(['en', 'zh', 'zh-hant', 'ja', 'ko', 'es'])('accepts %s', (v) => {
    expect(isLocale(v)).toBe(true)
  })
  it.each(['fr', 'zh-Hant', 'zh-tw', '', undefined])('rejects %s', (v) => {
    expect(isLocale(v)).toBe(false)
  })
})

describe('toLocale', () => {
  it('keeps a supported locale', () => {
    expect(toLocale('zh-hant')).toBe(LocaleEnum.zhHant)
  })
  it.each(['fr', 'EN', '', null, undefined, 1])('defaults %s to en', (v) => {
    expect(toLocale(v)).toBe(LocaleEnum.en)
  })
})

describe('fallbackLocale', () => {
  it.each([
    [LocaleEnum.zhHant, LocaleEnum.zh],
    [LocaleEnum.zh, LocaleEnum.zh],
    [LocaleEnum.en, LocaleEnum.en],
    [LocaleEnum.ja, LocaleEnum.en],
    [LocaleEnum.ko, LocaleEnum.en],
    [LocaleEnum.es, LocaleEnum.en],
  ])('%s -> %s', (l, expected) => {
    expect(fallbackLocale(l)).toBe(expected)
  })
})

describe('servedLocales', () => {
  it('serves every locale when en and zh exist', () => {
    expect(servedLocales(['en', 'zh'])).toEqual(['en', 'zh', 'zh-hant', 'ja', 'ko', 'es'])
  })
  it('serves ja, ko and es through the en fallback, zh-hant through zh', () => {
    expect(servedLocales(['en'])).toEqual(['en', 'ja', 'ko', 'es'])
    expect(servedLocales(['zh'])).toEqual(['zh', 'zh-hant'])
  })
  it('serves a ja-only post only in ja', () => {
    expect(servedLocales(['ja', null])).toEqual(['ja'])
  })
})
