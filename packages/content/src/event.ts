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
