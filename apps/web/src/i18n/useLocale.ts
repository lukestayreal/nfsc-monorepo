import { defaultLocale, isLocale, type LocaleEnum } from '@nfsc/content'
import { useLocale as useIntlLocale } from 'use-intl'

export function useLocale(): LocaleEnum {
  const locale = useIntlLocale()
  return isLocale(locale) ? locale : defaultLocale
}
