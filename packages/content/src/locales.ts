export enum LocaleEnum {
  en = 'en',
  zh = 'zh',
  zhHant = 'zh-hant',
  ja = 'ja',
  ko = 'ko',
  es = 'es',
}

export const defaultLocale = LocaleEnum.en
export const locales: LocaleEnum[] = [
  LocaleEnum.en,
  LocaleEnum.zh,
  LocaleEnum.zhHant,
  LocaleEnum.ja,
  LocaleEnum.ko,
  LocaleEnum.es,
]

export const isLocale = (v: unknown): v is LocaleEnum =>
  typeof v === 'string' && (locales as string[]).includes(v)

/** `v` if it is a supported locale, else the default one. */
export const toLocale = (v: unknown): LocaleEnum =>
  isLocale(v) ? v : defaultLocale

/**
 * Locale whose content is shown when a document has no version in `locale`.
 * Traditional falls back to Simplified (then converted to Traditional) and
 * Japanese, Korean and Spanish to English; en and zh have no fallback.
 */
export const fallbackLocale = (locale: LocaleEnum): LocaleEnum => {
  switch (locale) {
    case LocaleEnum.zhHant:
      return LocaleEnum.zh
    case LocaleEnum.ja:
    case LocaleEnum.ko:
    case LocaleEnum.es:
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
