export enum LocaleEnum {
  en = 'en',
  zh = 'zh',
  zhHant = 'zh-hant',
}

export const defaultLocale = LocaleEnum.en
export const locales: LocaleEnum[] = [
  LocaleEnum.en,
  LocaleEnum.zh,
  LocaleEnum.zhHant,
]

export const isLocale = (v: unknown): v is LocaleEnum =>
  typeof v === 'string' && (locales as string[]).includes(v)

/**
 * Locale whose content is shown when a document has no version in `locale`.
 * Traditional falls back to Simplified; others fall back to themselves.
 */
export const fallbackLocale = (locale: LocaleEnum): LocaleEnum =>
  locale === LocaleEnum.zhHant ? LocaleEnum.zh : locale
