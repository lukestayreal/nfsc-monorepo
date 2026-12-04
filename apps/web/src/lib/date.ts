import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import 'dayjs/locale/zh-cn'
import { LocaleEnum } from '@nfsc/content'

dayjs.extend(utc)

// Dates are always read in UTC so SSR and the browser agree regardless of the
// visitor's time zone (avoids hydration mismatches near UTC midnight).
export const siteDate = (date: string | null) => dayjs.utc(date)

export const displayDate = (locale: LocaleEnum, date: string | null) => {
  if (!date) return locale === 'en' ? 'Invalid date' : '没有日期'

  return siteDate(date)
    .locale(locale === 'en' ? 'en' : 'zh-cn')
    .format(locale === 'en' ? 'MMMM D, YYYY' : 'YYYY年 MMMMD日')
}
