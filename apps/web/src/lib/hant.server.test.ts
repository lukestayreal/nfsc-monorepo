import { describe, expect, it } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import { forLocale, toTraditional } from './hant.server'

describe('toTraditional', () => {
  it('converts Simplified strings to Traditional', () => {
    expect(toTraditional('郭文贵是谁？新中国联邦')).toBe('郭文貴是誰？新中國聯邦')
  })

  it('converts nested documents and relabels zh as zh-hant', () => {
    const post = {
      _id: 'abc',
      language: 'zh',
      slug: 'guo-wen-gui',
      title: '郭文贵',
      categories: [{ title: '新中国联邦', slug: 'nfsc' }],
      mainImage: { _type: 'image', asset: { _ref: 'image-x' }, alt: '头像' },
      publishedAt: '2024-03-01T00:00:00Z',
      count: 3,
      body: null,
    }
    expect(toTraditional(post)).toEqual({
      ...post,
      language: 'zh-hant',
      title: '郭文貴',
      categories: [{ title: '新中國聯邦', slug: 'nfsc' }],
      mainImage: { _type: 'image', asset: { _ref: 'image-x' }, alt: '頭像' },
    })
  })

  it('leaves hand-written Traditional documents untouched', () => {
    const post = { language: 'zh-hant', title: '手寫的标题' }
    expect(toTraditional([post])[0]).toBe(post)
  })
})

describe('forLocale', () => {
  it('only converts for zh-hant', () => {
    expect(forLocale(LocaleEnum.zh, '郭文贵')).toBe('郭文贵')
    expect(forLocale(LocaleEnum.en, '郭文贵')).toBe('郭文贵')
    expect(forLocale(LocaleEnum.zhHant, '郭文贵')).toBe('郭文貴')
  })
})
