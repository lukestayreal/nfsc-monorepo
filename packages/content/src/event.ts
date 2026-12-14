// Where and in which local time an event happened. Sanity stores the keys;
// the web app maps them to IANA zones and to translated labels.

export const EVENT_TIME_ZONES = {
  newYork: 'America/New_York',
  beijing: 'Asia/Shanghai',
  taipei: 'Asia/Taipei',
  hongKong: 'Asia/Hong_Kong',
} as const

export type EventTimeZone = keyof typeof EVENT_TIME_ZONES

export const EVENT_CITIES = [
  'newYork',
  'washington',
  'beijing',
  'taipei',
  'hongKong',
] as const

export type EventCity = (typeof EVENT_CITIES)[number]

export const isEventTimeZone = (key: unknown): key is EventTimeZone =>
  typeof key === 'string' && Object.hasOwn(EVENT_TIME_ZONES, key)

export const isEventCity = (key: unknown): key is EventCity =>
  typeof key === 'string' && (EVENT_CITIES as readonly string[]).includes(key)

/**
 * When and where an event happened is the same in every language, so Studio
 * copies these fields from one translation to the others in one step.
 */
export const EVENT_SYNC_FIELDS = [
  'publishedAt',
  'happenedAtPrecision',
  'timeZone',
  'city',
  'newsCoverage',
] as const

/** The patch that gives another translation this document's time, place and news coverage. */
export function eventSyncPatch(doc: Record<string, unknown>): {
  set: Record<string, unknown>
  unset: string[]
} {
  const set: Record<string, unknown> = {}
  const unset: string[] = []
  for (const field of EVENT_SYNC_FIELDS) {
    const value = doc[field]
    if (
      value === undefined ||
      value === null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0)
    )
      unset.push(field)
    else set[field] = value
  }
  return { set, unset }
}
