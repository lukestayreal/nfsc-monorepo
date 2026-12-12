import dayjs, { type Dayjs } from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import 'dayjs/locale/zh-cn'
import 'dayjs/locale/zh-tw'
import 'dayjs/locale/ja'
import 'dayjs/locale/ko'
import 'dayjs/locale/es'
import { EVENT_TIME_ZONES, isEventTimeZone, LocaleEnum } from '@nfsc/content'

dayjs.extend(utc)
dayjs.extend(timezone)

// Dates are always read in UTC so SSR and the browser agree regardless of the
// visitor's time zone (avoids hydration mismatches near UTC midnight).
export const siteDate = (date: string | null) => dayjs.utc(date)

/**
 * The event's date in its own local time (New York, Beijing, …) when the post
 * names a time zone, else UTC as above. Both sides compute the same result.
 */
export const eventDate = (
  date: string | null,
  timeZone?: string | null,
): Dayjs =>
  isEventTimeZone(timeZone)
    ? siteDate(date).tz(EVENT_TIME_ZONES[timeZone])
    : siteDate(date)

const DATE_FORMAT: Record<
  LocaleEnum,
  { dayjs: string; format: string; monthDay: string; missing: string }
> = {
  [LocaleEnum.en]: { dayjs: 'en', format: 'MMMM D, YYYY', monthDay: 'MMM D', missing: 'Invalid date' },
  [LocaleEnum.zh]: { dayjs: 'zh-cn', format: 'YYYY年M月D日', monthDay: 'M月D日', missing: '没有日期' },
  [LocaleEnum.zhHant]: { dayjs: 'zh-tw', format: 'YYYY年M月D日', monthDay: 'M月D日', missing: '沒有日期' },
  [LocaleEnum.ja]: { dayjs: 'ja', format: 'YYYY年M月D日', monthDay: 'M月D日', missing: '日付なし' },
  [LocaleEnum.ko]: { dayjs: 'ko', format: 'YYYY년 M월 D일', monthDay: 'M월 D일', missing: '날짜 없음' },
  [LocaleEnum.es]: { dayjs: 'es', format: 'D [de] MMMM [de] YYYY', monthDay: 'D MMM', missing: 'Sin fecha' },
}

export const displayDate = (
  locale: LocaleEnum,
  date: string | null,
  timeZone?: string | null,
) => {
  const f = DATE_FORMAT[locale]
  if (!date) return f.missing

  return eventDate(date, timeZone).locale(f.dayjs).format(f.format)
}

// Month and day only, for events listed under their year heading.
export const displayMonthDay = (
  locale: LocaleEnum,
  date: string | null,
  timeZone?: string | null,
) => {
  if (!date) return displayDate(locale, date)

  const f = DATE_FORMAT[locale]
  return eventDate(date, timeZone).locale(f.dayjs).format(f.monthDay)
}

/** 24-hour "HH:mm" in the event's local time; empty without a date. */
export const displayTime = (date: string | null, timeZone?: string | null) =>
  date ? eventDate(date, timeZone).format('HH:mm') : ''

const ZH_LEADING_DATE = /^(\d{4})年(\d{1,2})月(\d{1,2})日[\s，,、：:]*/
const EN_LEADING_DATE =
  /^(?:on\s+)?(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2}),?\s+(\d{4})[\s,:]*/i
const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
]

/**
 * Drop a date the title starts with ("2017年4月6日，…", "On April 18, 2017, …")
 * when it is the same day the timeline already shows next to it. A date that
 * differs is kept: it is information, not repetition.
 */
export const stripLeadingDate = (
  title: string,
  date: string | null,
  timeZone?: string | null,
) => {
  if (!date) return title
  const day = eventDate(date, timeZone)
  let match = title.match(ZH_LEADING_DATE)
  let y: number, m: number, d: number
  if (match) {
    ;[y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])]
  } else {
    match = title.match(EN_LEADING_DATE)
    if (!match) return title
    y = Number(match[3])
    m = MONTHS.indexOf(match[1].toLowerCase()) + 1
    d = Number(match[2])
  }
  if (y !== day.year() || m !== day.month() + 1 || d !== day.date()) {
    return title
  }
  const rest = title.slice(match[0].length).trim()
  if (!rest) return title
  return rest.charAt(0).toUpperCase() + rest.slice(1)
}
