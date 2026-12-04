import { LocaleEnum } from '@nfsc/content'

export type MetaTag = Record<string, string>

const keywords = [
  'miles guo',
  '郭文贵',
  'whistleblower',
  'whistleblower movement',
  '新中国联邦',
]

export function siteHead(locale: LocaleEnum): { meta: MetaTag[] } {
  const isEn = locale === LocaleEnum.en
  const title = isEn
    ? 'Miles Guo - the founder of NFSC, also the No.1 enemy of CCP | WiMG'
    : '郭文贵 - 新中国联邦创始人, 共产党头号敌人 |  WiMG'
  const description = isEn ? 'Click to know more about Miles Guo' : '点击了解更多'
  const image = `https://whoismilesguo.info/banner-${isEn ? 'en' : 'zh'}.png`
  const alt = 'Who is Miles Guo?'

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'keywords', content: keywords.join(', ') },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: alt },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: image },
      { property: 'og:image:alt', content: alt },
    ],
  }
}
