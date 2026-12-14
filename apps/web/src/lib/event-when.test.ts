import { describe, expect, it } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import { eventWhen } from './event-when'

const founded = '2020-06-04T13:24:00.000Z'
const zh = LocaleEnum.zh

describe('eventWhen', () => {
  it('a time-precise event with a zone shows date, time, zone and city', () => {
    expect(
      eventWhen(zh, { date: founded, timeZone: 'newYork', city: 'newYork', precision: 'time' }),
    ).toEqual({ day: '6月4日', time: '09:24', timeZone: 'newYork', city: 'newYork' })
  })
  it('never shows a time without a zone: it would be an unlabelled UTC time', () => {
    expect(eventWhen(zh, { date: founded, precision: 'time' })).toEqual({
      day: '6月4日',
      time: '',
      timeZone: undefined,
      city: undefined,
    })
  })
  it('a day-precise event shows no time', () => {
    expect(eventWhen(zh, { date: founded, timeZone: 'beijing' }).time).toBe('')
  })
  it('drops the zone for year- and month-precise events, keeps the city', () => {
    expect(
      eventWhen(zh, { date: founded, timeZone: 'newYork', city: 'hongKong', precision: 'year' }),
    ).toEqual({ day: '', time: '', timeZone: undefined, city: 'hongKong' })
    expect(
      eventWhen(zh, { date: founded, timeZone: 'newYork', precision: 'month' }, true),
    ).toEqual({ day: '2020年6月', time: '', timeZone: undefined, city: undefined })
  })
  it('ignores unknown keys', () => {
    expect(eventWhen(zh, { date: founded, timeZone: 'mars', city: 'atlantis' })).toEqual({
      day: '6月4日',
      time: '',
      timeZone: undefined,
      city: undefined,
    })
  })
})
