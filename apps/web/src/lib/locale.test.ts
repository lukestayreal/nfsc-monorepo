import { describe, expect, it } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import {
  cookieLocale,
  langTag,
  localeCookie,
  pickLocale,
  preferredLocale,
} from './locale'

describe('pickLocale', () => {
  it.each([
    ['zh-CN,zh;q=0.9,en;q=0.8', LocaleEnum.zh],
    ['zh-Hans-CN', LocaleEnum.zh],
    ['zh-SG', LocaleEnum.zh],
    ['zh', LocaleEnum.zh],
    ['zh-TW', LocaleEnum.zhHant],
    ['zh-HK,zh;q=0.9', LocaleEnum.zhHant],
    ['zh-MO', LocaleEnum.zhHant],
    ['zh-Hant', LocaleEnum.zhHant],
    ['zh-Hant-HK', LocaleEnum.zhHant],
    ['en-US,en', LocaleEnum.en],
    ['en;q=0.5,zh;q=0.9', LocaleEnum.zh],
    ['en;q=0.5,zh-TW;q=0.9', LocaleEnum.zhHant],
    ['ja-JP,ja;q=0.9,en;q=0.8', LocaleEnum.ja],
    ['ja', LocaleEnum.ja],
    ['ko-KR,ko;q=0.9,en;q=0.8', LocaleEnum.ko],
    ['es-MX,es;q=0.9,en;q=0.8', LocaleEnum.es],
    ['es-419', LocaleEnum.es],
    ['fr-FR', LocaleEnum.en],
    ['*', LocaleEnum.en],
    ['', LocaleEnum.en],
    [null, LocaleEnum.en],
    [undefined, LocaleEnum.en],
  ])('%s -> %s', (header, expected) => {
    expect(pickLocale(header)).toBe(expected)
  })
})

describe('langTag', () => {
  it.each([
    ['en', 'en'],
    ['zh', 'zh-Hans'],
    ['zh-hant', 'zh-Hant'],
    ['ja', 'ja'],
    ['ko', 'ko'],
    ['es', 'es'],
    ['fr', 'fr'],
  ])('%s -> %s', (l, tag) => {
    expect(langTag(l)).toBe(tag)
  })
  it('passes undefined through', () => {
    expect(langTag(undefined)).toBeUndefined()
  })
})

describe('locale cookie', () => {
  it('round-trips through a Cookie header', () => {
    const [pair] = localeCookie(LocaleEnum.ja).split(';')
    expect(cookieLocale(`a=1; ${pair}; b=2`)).toBe(LocaleEnum.ja)
  })
  it.each([null, '', 'locale=fr', 'other=ja', 'xlocale=ja'])('ignores %j', (h) => {
    expect(cookieLocale(h)).toBeUndefined()
  })
})

describe('preferredLocale', () => {
  const req = (headers: Record<string, string>) =>
    new Request('https://example.test/', { headers })
  it('prefers the cookie over Accept-Language', () => {
    expect(
      preferredLocale(req({ cookie: 'locale=zh-hant', 'accept-language': 'ja' })),
    ).toBe(LocaleEnum.zhHant)
  })
  it('falls back to Accept-Language without a valid cookie', () => {
    expect(
      preferredLocale(req({ cookie: 'locale=xx', 'accept-language': 'ja,en;q=0.5' })),
    ).toBe(LocaleEnum.ja)
  })
})
