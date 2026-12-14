import { describe, expect, it } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import {
  displayDate,
  displayEventDate,
  displayMonthDay,
  displayTime,
  eventDate,
  precisionOf,
  siteDate,
  stripLeadingDate,
} from './date'

describe('displayDate (UTC)', () => {
  it('formats near-midnight UTC as the UTC day regardless of TZ', () => {
    expect(displayDate(LocaleEnum.en, '2024-03-01T02:00:00Z')).toBe(
      'March 1, 2024',
    )
    expect(displayDate(LocaleEnum.zh, '2024-03-01T02:00:00Z')).toBe(
      '2024年3月1日',
    )
    expect(displayDate(LocaleEnum.zhHant, '2024-03-01T02:00:00Z')).toBe(
      '2024年3月1日',
    )
    expect(displayDate(LocaleEnum.ko, '2024-03-01T02:00:00Z')).toBe(
      '2024년 3월 1일',
    )
    expect(displayDate(LocaleEnum.es, '2024-03-01T02:00:00Z')).toBe(
      '1 de marzo de 2024',
    )
  })
  it('siteDate year is the UTC year', () => {
    expect(siteDate('2024-01-01T02:00:00Z').year()).toBe(2024)
  })
  it('handles null', () => {
    expect(displayDate(LocaleEnum.en, null)).toBe('Invalid date')
    expect(displayDate(LocaleEnum.zhHant, null)).toBe('沒有日期')
    expect(displayDate(LocaleEnum.ja, null)).toBe('日付なし')
    expect(displayDate(LocaleEnum.ko, null)).toBe('날짜 없음')
    expect(displayDate(LocaleEnum.es, null)).toBe('Sin fecha')
  })
})

describe('test environment', () => {
  it('runs in a non-UTC time zone', () => {
    expect(new Date('2024-03-01T02:00:00Z').getDate()).toBe(29)
  })
})

describe('displayMonthDay', () => {
  it('drops the year', () => {
    expect(displayMonthDay(LocaleEnum.en, '2017-04-06T15:41:00Z')).toBe('Apr 6')
    expect(displayMonthDay(LocaleEnum.zh, '2017-04-06T15:41:00Z')).toBe('4月6日')
  })
})

describe('stripLeadingDate', () => {
  const day = '2017-04-18T11:03:00.000Z'
  it('drops a zh date prefix that matches the event day', () => {
    expect(
      stripLeadingDate('2017年4月18日，中共操纵国际刑警组织发出红色通缉令', day),
    ).toBe('中共操纵国际刑警组织发出红色通缉令')
  })
  it('drops an en "On <date>," prefix and capitalizes', () => {
    expect(
      stripLeadingDate('On April 18, 2017, the CCP manipulated Interpol', day),
    ).toBe('The CCP manipulated Interpol')
  })
  it('keeps a date that differs from the event day', () => {
    const title = '2017年6月16日，郭文贵先生爆料王岐山家族'
    expect(stripLeadingDate(title, '2017-06-17T11:03:00.000Z')).toBe(title)
  })
  it('keeps titles without a leading date, or that are only a date', () => {
    expect(stripLeadingDate('GTV上线', day)).toBe('GTV上线')
    expect(stripLeadingDate('2017年4月18日', day)).toBe('2017年4月18日')
    expect(stripLeadingDate('“4.19断播门” 直播中断', day)).toBe('“4.19断播门” 直播中断')
  })
})

describe('event time zone', () => {
  // NFSC was founded on June 4, 2020 in New York: 13:24Z on the 4th, and a
  // second record of the same moment stored as 01:23Z on the 5th.
  const founded = '2020-06-04T13:24:00.000Z'
  const foundedLate = '2020-06-05T01:23:00.000Z'

  it('shows the local date of the zone', () => {
    expect(displayDate(LocaleEnum.zh, foundedLate, 'newYork')).toBe('2020年6月4日')
    expect(displayMonthDay(LocaleEnum.zh, foundedLate, 'newYork')).toBe('6月4日')
    expect(displayDate(LocaleEnum.zh, foundedLate, 'beijing')).toBe('2020年6月5日')
  })
  it('shows the local hour:minute, with daylight saving', () => {
    expect(displayTime(founded, 'newYork')).toBe('09:24')
    expect(displayTime(founded, 'beijing')).toBe('21:24')
    expect(displayTime(founded, 'taipei')).toBe('21:24')
    expect(displayTime(founded, 'hongKong')).toBe('21:24')
    expect(displayTime('2020-01-10T14:00:00Z', 'newYork')).toBe('09:00')
  })
  it('falls back to UTC without a zone or with an unknown one', () => {
    expect(displayDate(LocaleEnum.zh, foundedLate)).toBe('2020年6月5日')
    expect(displayDate(LocaleEnum.zh, foundedLate, null)).toBe('2020年6月5日')
    expect(displayDate(LocaleEnum.zh, foundedLate, 'mars')).toBe('2020年6月5日')
    expect(displayTime(founded, 'mars')).toBe('13:24')
  })
  it('keeps the missing-date text', () => {
    expect(displayDate(LocaleEnum.zh, null, 'newYork')).toBe('没有日期')
    expect(displayMonthDay(LocaleEnum.zh, null, 'newYork')).toBe('没有日期')
    expect(displayTime(null, 'newYork')).toBe('')
  })
  it('groups by the local year', () => {
    expect(eventDate('2021-01-01T02:00:00Z', 'newYork').year()).toBe(2020)
    expect(eventDate('2021-01-01T02:00:00Z').year()).toBe(2021)
  })
  it('strips a leading date that matches the local day', () => {
    const title = '2017年6月16日，郭文贵先生爆料王岐山家族'
    expect(stripLeadingDate(title, '2017-06-17T01:03:00.000Z', 'newYork')).toBe(
      '郭文贵先生爆料王岐山家族',
    )
  })
})

describe('precision', () => {
  const d = '2020-06-05T01:23:00.000Z'
  it('defaults to a day', () => {
    expect(precisionOf(null)).toBe('date')
    expect(precisionOf('nonsense')).toBe('date')
    expect(precisionOf('year')).toBe('year')
    expect(precisionOf('month')).toBe('month')
    expect(precisionOf('time')).toBe('time')
  })
  it('a year-precise event shows only the year, and nothing on a card', () => {
    expect(displayEventDate(LocaleEnum.zh, d, null, 'year', true)).toBe('2020年')
    expect(displayEventDate(LocaleEnum.en, d, null, 'year', true)).toBe('2020')
    expect(displayEventDate(LocaleEnum.ko, d, null, 'year', true)).toBe('2020년')
    expect(displayEventDate(LocaleEnum.zh, d, null, 'year')).toBe('')
  })
  it('a month-precise event shows the month', () => {
    expect(displayEventDate(LocaleEnum.zh, d, null, 'month', true)).toBe('2020年6月')
    expect(displayEventDate(LocaleEnum.zh, d, null, 'month')).toBe('6月')
    expect(displayEventDate(LocaleEnum.en, d, null, 'month', true)).toBe('June 2020')
    expect(displayEventDate(LocaleEnum.en, d, null, 'month')).toBe('June')
    expect(displayEventDate(LocaleEnum.es, d, null, 'month', true)).toBe('junio de 2020')
    expect(displayEventDate(LocaleEnum.ko, d, null, 'month')).toBe('6월')
  })
  it('a day- or time-precise event shows the day, in its time zone', () => {
    expect(displayEventDate(LocaleEnum.zh, d, 'newYork', 'date', true)).toBe('2020年6月4日')
    expect(displayEventDate(LocaleEnum.zh, d, 'newYork', 'time')).toBe('6月4日')
    expect(displayEventDate(LocaleEnum.zh, d, null, null)).toBe('6月5日')
  })
  it('month and year follow the time zone too', () => {
    expect(displayEventDate(LocaleEnum.zh, '2021-01-01T02:00:00Z', 'newYork', 'year', true)).toBe('2020年')
  })
  it('keeps the missing-date text', () => {
    expect(displayEventDate(LocaleEnum.zh, null, null, 'year', true)).toBe('没有日期')
  })
})
