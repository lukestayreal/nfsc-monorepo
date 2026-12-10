import { LocaleEnum, defaultLocale, isLocale } from '@nfsc/content'

// Traditional-script regions when a `zh` tag carries no explicit script.
const HANT_REGIONS = new Set(['tw', 'hk', 'mo'])

/** Map one lowercased BCP 47 tag to a supported locale, if any. */
export function matchTag(tag: string): LocaleEnum | undefined {
  const [primary, ...rest] = tag.split('-')
  if (primary === 'zh') {
    if (rest.includes('hant')) return LocaleEnum.zhHant
    if (rest.includes('hans')) return LocaleEnum.zh
    return rest.some((s) => HANT_REGIONS.has(s))
      ? LocaleEnum.zhHant
      : LocaleEnum.zh
  }
  return isLocale(primary) ? primary : undefined
}

/**
 * Pick a supported locale from an Accept-Language header.
 * Entries are ranked by q (stable for ties). `zh` goes to Traditional for a
 * Hant script or a TW/HK/MO region, otherwise Simplified; other tags match on
 * their primary language subtag. Falls back to `en`.
 */
export function pickLocale(
  acceptLanguage: string | null | undefined,
): LocaleEnum {
  if (!acceptLanguage) return defaultLocale

  const ranked = acceptLanguage
    .split(',')
    .map((part, index) => {
      const [tag = '', ...params] = part.trim().split(';')
      const qParam = params
        .map((p) => p.trim())
        .find((p) => p.toLowerCase().startsWith('q='))
      const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1
      return { tag: tag.trim().toLowerCase(), q: Number.isNaN(q) ? 0 : q, index }
    })
    .filter((e) => e.tag && e.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index)

  for (const { tag } of ranked) {
    const match = matchTag(tag)
    if (match) return match
  }
  return defaultLocale
}

/**
 * BCP 47 tag for `lang` / `hreflang`. Chinese carries its script so browsers
 * pick the right glyphs and search engines tell the two scripts apart.
 */
const LANG_TAG: Record<LocaleEnum, string> = {
  [LocaleEnum.en]: 'en',
  [LocaleEnum.zh]: 'zh-Hans',
  [LocaleEnum.zhHant]: 'zh-Hant',
  [LocaleEnum.ja]: 'ja',
  [LocaleEnum.ko]: 'ko',
  [LocaleEnum.es]: 'es',
}

export function langTag(locale: string): string
export function langTag(locale: string | null | undefined): string | undefined
export function langTag(locale: string | null | undefined) {
  if (locale == null) return undefined
  return isLocale(locale) ? LANG_TAG[locale] : locale
}

/** Cookie holding the language a visitor picked in the switcher. */
const LOCALE_COOKIE = 'locale'
const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

export function localeCookie(locale: LocaleEnum): string {
  return `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax`
}

/** The visitor's chosen locale from a Cookie header, if valid. */
export function cookieLocale(
  cookieHeader: string | null | undefined,
): LocaleEnum | undefined {
  if (!cookieHeader) return undefined
  for (const part of cookieHeader.split(';')) {
    const [name, ...value] = part.trim().split('=')
    if (name === LOCALE_COOKIE) {
      const v = decodeURIComponent(value.join('='))
      return isLocale(v) ? v : undefined
    }
  }
  return undefined
}

/** Locale for a request to `/`: the picked language first, then the browser's. */
export const preferredLocale = (request: Request): LocaleEnum =>
  cookieLocale(request.headers.get('cookie')) ??
  pickLocale(request.headers.get('accept-language'))

/**
 * The post's own language when it is shown in place of a missing `locale`
 * version (e.g. English on /es), else undefined. Traditional pages show
 * Simplified posts converted to Traditional, which is not a fallback.
 */
export function fallbackLanguage(
  language: string | null | undefined,
  locale: LocaleEnum,
): string | undefined {
  if (!language || language === locale) return undefined
  if (locale === LocaleEnum.zhHant && language === LocaleEnum.zh) return undefined
  return language
}

/** True when more than half of `posts` are fallbacks for `locale`. */
export const mostlyFallback = (
  posts: readonly { language?: string | null }[],
  locale: LocaleEnum,
): boolean =>
  posts.filter((p) => fallbackLanguage(p.language, locale)).length * 2 >
  posts.length

/** `language`'s name written in `locale`, e.g. "inglés" for en on /es. */
export function languageName(language: string, locale: LocaleEnum): string {
  try {
    return (
      new Intl.DisplayNames([langTag(locale)], { type: 'language' }).of(
        langTag(language),
      ) ?? language
    )
  } catch {
    return language
  }
}
