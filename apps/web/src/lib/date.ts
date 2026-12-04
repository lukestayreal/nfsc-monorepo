import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import { LocaleEnum } from '@nfsc/content'

export const displayDate = (locale: LocaleEnum, date: string | null) => {
  if (!date) return locale === 'en' ? 'Invalid date' : '没有日期'

  return dayjs(date)
    .locale(locale === 'en' ? 'en' : 'zh-cn')
    .format(locale === 'en' ? 'MMMM D, YYYY' : 'YYYY年 MMMMD日')
}
