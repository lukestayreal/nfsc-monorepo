import {
  LocaleEnum,
  locales,
  servedLocales,
  type POST_PAGE_QUERY_RESULT,
} from '@nfsc/content'
import { messages } from '@/i18n/messages'
import { shareImageUrl } from './image'
import { langTag } from './locale'
import { absoluteUrl, SITE_URL } from './site'

type MetaTag = Record<string, string>
type LinkTag = { rel: string; href: string; hrefLang?: string }

// The post itself, without the page's neighbour fields.
type Post = Omit<
  NonNullable<POST_PAGE_QUERY_RESULT>,
  'previous' | 'next' | 'related' | 'relatedCategory'
>

const keywords = [
  'miles guo',
  '郭文贵',
  'whistleblower',
  'whistleblower movement',
  '新中国联邦',
]

const SITE_NAME = 'WiMG'

const OG_LOCALE: Record<LocaleEnum, string> = {
  [LocaleEnum.en]: 'en_US',
  [LocaleEnum.zh]: 'zh_CN',
  [LocaleEnum.zhHant]: 'zh_TW',
  [LocaleEnum.ja]: 'ja_JP',
  [LocaleEnum.ko]: 'ko_KR',
  [LocaleEnum.es]: 'es_ES',
}

const SITE_IMAGE_ALT: Record<LocaleEnum, string> = {
  [LocaleEnum.en]: 'Who is Miles Guo?',
  [LocaleEnum.zh]: '郭文贵是谁？',
  [LocaleEnum.zhHant]: '郭文貴是誰？',
  [LocaleEnum.ja]: '郭文貴（マイルズ・グオ）とは？',
  [LocaleEnum.ko]: '궈원구이(마일스 궈)는 누구인가?',
  [LocaleEnum.es]: '¿Quién es Miles Guo (Guo Wengui)?',
}

const SITE_TITLE: Record<LocaleEnum, string> = {
  [LocaleEnum.en]:
    'Miles Guo - the founder of NFSC, also the No.1 enemy of CCP | WiMG',
  [LocaleEnum.zh]: '郭文贵 - 新中国联邦创始人, 共产党头号敌人 |  WiMG',
  [LocaleEnum.zhHant]: '郭文貴 - 新中國聯邦創始人, 共產黨頭號敵人 |  WiMG',
  [LocaleEnum.ja]:
    '郭文貴（マイルズ・グオ）- 新中国連邦の創設者、中国共産党の最大の敵 | WiMG',
  [LocaleEnum.ko]:
    '궈원구이(마일스 궈) - 신중국연방 창립자, 중국 공산당의 최대 적 | WiMG',
  [LocaleEnum.es]:
    'Miles Guo - fundador del Nuevo Estado Federal de China, enemigo número uno del PCCh | WiMG',
}

// Share images per locale: Traditional reuses the Simplified art, Japanese
// Korean and Spanish the English art, until they get their own.
const SITE_IMAGE: Record<LocaleEnum, string> = {
  [LocaleEnum.en]: '/og-en.jpg',
  [LocaleEnum.zh]: '/og-zh.jpg',
  [LocaleEnum.zhHant]: '/og-zh.jpg',
  [LocaleEnum.ja]: '/og-en.jpg',
  [LocaleEnum.ko]: '/og-en.jpg',
  [LocaleEnum.es]: '/og-en.jpg',
}

/**
 * og:locale:alternate values for a page in `locale`. Rendered by the root
 * document, not head(): TanStack's HeadContent keeps one meta per
 * name/property, so a list of these in head() collapses to the last one.
 */
export const ogLocaleAlternates = (locale: LocaleEnum) =>
  locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l])

/** Tags every page shares. `path` has no origin and no query string. */
function baseMeta(
  locale: LocaleEnum,
  path: string,
  type: 'website' | 'article',
): MetaTag[] {
  return [
    { property: 'og:url', content: absoluteUrl(path) },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:locale', content: OG_LOCALE[locale] },
    { property: 'og:type', content: type },
    { name: 'twitter:card', content: 'summary_large_image' },
  ]
}

/** 1200x630 JPG share image; twitter:* mirrors og:*. */
function imageMeta(url: string, alt: string): MetaTag[] {
  return [
    { property: 'og:image', content: url },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:type', content: 'image/jpeg' },
    { property: 'og:image:alt', content: alt },
    { name: 'twitter:image', content: url },
    { name: 'twitter:image:alt', content: alt },
  ]
}

/** Browser/share title of a page other than home or a post. */
export const pageTitle = (page: string) => `${page} | ${SITE_NAME}`

/** The title tags, kept in step: <title>, og:title and twitter:title. */
const titleMeta = (title: string): MetaTag[] => [
  { title },
  { name: 'twitter:title', content: title },
  { property: 'og:title', content: title },
]

/**
 * Site-wide tags for a page in `locale`. `title` defaults to the home page's;
 * other pages pass their own, e.g. pageTitle(...).
 */
export function siteHead(
  locale: LocaleEnum,
  path: string,
  title: string = SITE_TITLE[locale],
): { meta: MetaTag[] } {
  const description = messages[locale].metadata.description

  return {
    meta: [
      ...titleMeta(title),
      { name: 'description', content: description },
      { name: 'keywords', content: keywords.join(', ') },
      { name: 'twitter:description', content: description },
      { property: 'og:description', content: description },
      ...baseMeta(locale, path, 'website'),
      ...imageMeta(`${SITE_URL}${SITE_IMAGE[locale]}`, SITE_IMAGE_ALT[locale]),
    ],
  }
}

export const aboutTitle = (locale: LocaleEnum) =>
  pageTitle(messages[locale].header.aboutMilesGuo)

export const notFoundTitle = (locale: LocaleEnum) =>
  pageTitle(messages[locale].notFound.title)

/**
 * Title tags of a 404. Only the title: the rest comes from the $locale
 * route's siteHead, and a leaf's tags win over its parent's.
 */
export const notFoundHead = (locale: LocaleEnum) => ({
  meta: titleMeta(notFoundTitle(locale)),
})

export function postHead(
  post: Post,
  locale: LocaleEnum,
  path: string,
): { meta: MetaTag[]; links: LinkTag[] } {
  const title = post.title ? post.title : 'Post not found'
  const description = post.excerpt
    ? post.excerpt
    : messages[locale].metadata.description
  const keywords = post.categories?.map((c) => c?.title).join(', ')

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      ...(keywords ? [{ name: 'keywords', content: keywords }] : []),
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      ...baseMeta(locale, path, 'article'),
      ...(post.publishedAt
        ? [{ property: 'article:published_time', content: post.publishedAt }]
        : []),
      // No mainImage: emit nothing, so the parent route's site image applies.
      ...(post.mainImage
        ? imageMeta(shareImageUrl(post.mainImage), post.mainImage.alt || title)
        : []),
    ],
    links: pageLinks(
      locale,
      path.slice(`/${locale}`.length),
      servedLocales(post.languages),
    ),
  }
}

/**
 * canonical + hreflang alternates for one page. `rest` is the path after the
 * locale ('' for the home page). Only leaf routes emit these: TanStack
 * concatenates links from every matched route, so a parent's would duplicate.
 *
 * x-default: the home page's is `/`, which redirects by language; other pages
 * point at English when it serves them.
 */
export function pageLinks(
  locale: LocaleEnum,
  rest: string,
  served: readonly LocaleEnum[] = locales,
): LinkTag[] {
  const href = (l: LocaleEnum) => absoluteUrl(`/${l}${rest}`)
  const xDefault =
    rest === ''
      ? absoluteUrl('/')
      : served.includes(LocaleEnum.en)
        ? href(LocaleEnum.en)
        : undefined
  return [
    { rel: 'canonical', href: href(locale) },
    ...served.map((l) => ({ rel: 'alternate', hrefLang: langTag(l), href: href(l) })),
    ...(xDefault ? [{ rel: 'alternate', hrefLang: 'x-default', href: xDefault }] : []),
  ]
}
