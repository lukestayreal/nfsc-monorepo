import clsx from 'clsx'
import { useTranslations } from 'use-intl'
import type { LocaleEnum } from '@nfsc/content'
import { eventWhen } from '@/lib/event-when'

/**
 * When and where an event happened: "6月4日 09:24 纽约时间 · 纽约". Only as
 * precise as the post says: a year-precise event shows no date on a card,
 * and a time needs a time zone. See `eventWhen`.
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
  const when = eventWhen(locale, { date, timeZone, city, precision }, full)
  const stamp = [when.day, when.time].filter(Boolean).join(' ')
  if (!stamp && !when.city) return null

  return (
    <span
      lang={lang}
      className={clsx('inline-flex flex-wrap items-baseline gap-x-1.5', className)}
    >
      {stamp && (
        <time dateTime={date ?? undefined} className="tabular-nums">
          {stamp}
        </time>
      )}
      {when.timeZone && <span>{t(`timeZone.${when.timeZone}`)}</span>}
      {when.city && (
        <>
          {stamp && <span aria-hidden="true">·</span>}
          <span>{t(`city.${when.city}`)}</span>
        </>
      )}
    </span>
  )
}
