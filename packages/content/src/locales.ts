export enum LocaleEnum {
  en = 'en',
  zh = 'zh',
  zhHant = 'zh-hant',
  ja = 'ja',
}

export const defaultLocale = LocaleEnum.en
export const locales: LocaleEnum[] = [
  LocaleEnum.en,
  LocaleEnum.zh,
  LocaleEnum.zhHant,
  LocaleEnum.ja,
]

export const isLocale = (v: unknown): v is LocaleEnum =>
  typeof v === 'string' && (locales as string[]).includes(v)

/**
 * Locale whose content is shown when a document has no version in `locale`.
 * Traditional falls back to Simplified (then converted to Traditional) and
 * Japanese to English; en and zh have no fallback.
 */
export const fallbackLocale = (locale: LocaleEnum): LocaleEnum => {
  switch (locale) {
    case LocaleEnum.zhHant:
      return LocaleEnum.zh
    case LocaleEnum.ja:
      return LocaleEnum.en
    default:
      return locale
  }
}

/**
 * Locales whose /{locale}/post/{slug} page serves a post, given the languages
 * the post exists in: its own language, or its fallback's.
 */
export const servedLocales = (languages: readonly (string | null)[]) =>
  locales.filter(
    (l) => languages.includes(l) || languages.includes(fallbackLocale(l)),
  )
