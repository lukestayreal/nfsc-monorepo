import clsx from 'clsx'
import { useTranslations } from 'use-intl'
import { isEventCity, isEventTimeZone, type LocaleEnum } from '@nfsc/content'
import { displayDate, displayMonthDay, displayTime } from '@/lib/date'

/**
 * When and where an event happened: "6月4日 09:24 纽约时间 · 纽约". The date
 * is the event's local date when it names a time zone; the hour:minute only
 * appears for posts marked precise to the time. Unknown keys are ignored.
 */
export function EventWhen({
  locale,
  date,
  timeZone,
  city,
  precision,
  full = false,
  lang,
  className,
}: {
  locale: LocaleEnum
  date: string | null
  timeZone?: string | null
  city?: string | null
  precision?: string | null
  /** Full date with the year (article header) instead of month and day. */
  full?: boolean
  lang?: string
  className?: string
}) {
  const t = useTranslations('event')
  const zone = isEventTimeZone(timeZone) ? timeZone : undefined
  const place = isEventCity(city) ? city : undefined
  const time = precision === 'time' ? displayTime(date, zone) : ''
  const day = (full ? displayDate : displayMonthDay)(locale, date, zone)

  return (
    <span
      lang={lang}
      className={clsx('inline-flex flex-wrap items-baseline gap-x-1.5', className)}
    >
      <time dateTime={date ?? undefined} className="tabular-nums">
        {time ? `${day} ${time}` : day}
      </time>
      {zone && <span>{t(`timeZone.${zone}`)}</span>}
      {place && (
        <>
          <span aria-hidden="true">·</span>
          <span>{t(`city.${place}`)}</span>
        </>
      )}
    </span>
  )
}
