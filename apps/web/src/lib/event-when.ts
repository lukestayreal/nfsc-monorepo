import {
  type EventCity,
  type EventTimeZone,
  isEventCity,
  isEventTimeZone,
  type LocaleEnum,
} from '@nfsc/content'
import { displayEventDate, displayTime, precisionOf } from './date'

export type EventFields = {
  date: string | null
  timeZone?: string | null
  city?: string | null
  precision?: string | null
}

/**
 * What to show for when and where an event happened, as precise as it is
 * known: the date (empty for a year-precise event on a card), the local
 * hour:minute (only for time-precise events that name a zone, never an
 * unlabelled UTC time), the zone (only beside a day) and the city.
 */
export function eventWhen(
  locale: LocaleEnum,
  { date, timeZone, city, precision }: EventFields,
  full = false,
): { day: string; time: string; timeZone?: EventTimeZone; city?: EventCity } {
  const p = precisionOf(precision)
  const zone = isEventTimeZone(timeZone) ? timeZone : undefined
  const showsDay = p === 'date' || p === 'time'
  return {
    day: displayEventDate(locale, date, zone, p, full),
    time: p === 'time' && zone ? displayTime(date, zone) : '',
    timeZone: showsDay ? zone : undefined,
    city: isEventCity(city) ? city : undefined,
  }
}
