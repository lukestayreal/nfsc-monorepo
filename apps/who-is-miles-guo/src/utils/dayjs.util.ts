import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import { LocaleEnum } from '../../constants/app.constants'
import 'dayjs/locale/zh-cn' // 导入本地化语言

dayjs.extend(utc)

// Dates are always read in UTC so the server render and the browser render
// agree regardless of the visitor's time zone (otherwise React hydration fails
// for posts published near midnight UTC). Matches FormattedDate / formatDate.
export const siteDate = (date: string | null) => dayjs.utc(date)

export const displayDate = (locale: LocaleEnum, date: string | null) => {
  if (!date) return locale === 'en' ? 'Invalid date' : '没有日期'

  return siteDate(date)
    .locale(locale === 'en' ? 'en' : 'zh-cn')
    .format(locale === 'en' ? 'MMMM D, YYYY' : 'YYYY年 MMMMD日')
}
