import { describe, expect, it } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import { pickLocale } from './locale'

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
    ['fr-FR', LocaleEnum.en],
    ['*', LocaleEnum.en],
    ['', LocaleEnum.en],
    [null, LocaleEnum.en],
    [undefined, LocaleEnum.en],
  ])('%s -> %s', (header, expected) => {
    expect(pickLocale(header)).toBe(expected)
  })
})
