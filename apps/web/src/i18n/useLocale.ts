import { toLocale, type LocaleEnum } from '@nfsc/content'
import { useLocale as useIntlLocale } from 'use-intl'

export function useLocale(): LocaleEnum {
  return toLocale(useIntlLocale())
}
