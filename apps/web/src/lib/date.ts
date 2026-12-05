import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import 'dayjs/locale/zh-cn'
import 'dayjs/locale/zh-tw'
import { LocaleEnum } from '@nfsc/content'

dayjs.extend(utc)

// Dates are always read in UTC so SSR and the browser agree regardless of the
// visitor's time zone (avoids hydration mismatches near UTC midnight).
export const siteDate = (date: string | null) => dayjs.utc(date)

const DATE_FORMAT: Record<
  LocaleEnum,
  { dayjs: string; format: string; missing: string }
> = {
  [LocaleEnum.en]: { dayjs: 'en', format: 'MMMM D, YYYY', missing: 'Invalid date' },
  [LocaleEnum.zh]: { dayjs: 'zh-cn', format: 'YYYY年M月D日', missing: '没有日期' },
  [LocaleEnum.zhHant]: { dayjs: 'zh-tw', format: 'YYYY年M月D日', missing: '沒有日期' },
}

export const displayDate = (locale: LocaleEnum, date: string | null) => {
  const f = DATE_FORMAT[locale]
  if (!date) return f.missing

  return siteDate(date).locale(f.dayjs).format(f.format)
}
