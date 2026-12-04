import { describe, expect, it } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import { pickLocale } from './locale'

describe('pickLocale', () => {
  it.each([
    ['zh-CN,zh;q=0.9,en;q=0.8', LocaleEnum.zh],
    ['zh-TW', LocaleEnum.zh],
    ['en-US,en', LocaleEnum.en],
    ['en;q=0.5,zh;q=0.9', LocaleEnum.zh],
    ['fr-FR', LocaleEnum.en],
    ['*', LocaleEnum.en],
    ['', LocaleEnum.en],
    [null, LocaleEnum.en],
    [undefined, LocaleEnum.en],
  ])('%s -> %s', (header, expected) => {
    expect(pickLocale(header)).toBe(expected)
  })
})
