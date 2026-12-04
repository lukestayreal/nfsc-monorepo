import { describe, expect, it } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import { siteHead } from './seo'

const find = (
  meta: ReturnType<typeof siteHead>['meta'],
  key: 'name' | 'property',
  value: string,
) => meta.find((m) => (m as Record<string, unknown>)[key] === value)

describe('siteHead', () => {
  it('zh has title, og:image and twitter:card', () => {
    const { meta } = siteHead(LocaleEnum.zh)
    expect(meta).toContainEqual({
      title: '郭文贵 - 新中国联邦创始人, 共产党头号敌人 |  WiMG',
    })
    expect(find(meta, 'property', 'og:image')).toMatchObject({
      content: 'https://whoismilesguo.info/banner-zh.png',
    })
    expect(find(meta, 'name', 'twitter:card')).toMatchObject({
      content: 'summary_large_image',
    })
  })

  it('en has description', () => {
    const { meta } = siteHead(LocaleEnum.en)
    expect(find(meta, 'name', 'description')).toMatchObject({
      content: 'Click to know more about Miles Guo',
    })
    expect(find(meta, 'property', 'og:image')).toMatchObject({
      content: 'https://whoismilesguo.info/banner-en.png',
    })
  })
})
