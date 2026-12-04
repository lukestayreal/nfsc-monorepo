export enum LocaleEnum {
  en = 'en',
  zh = 'zh',
}

export const defaultLocale = LocaleEnum.en
export const locales: LocaleEnum[] = [LocaleEnum.en, LocaleEnum.zh]

export const isLocale = (v: unknown): v is LocaleEnum =>
  typeof v === 'string' && (locales as string[]).includes(v)
