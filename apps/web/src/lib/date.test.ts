import { describe, expect, it } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import { displayDate, displayMonthDay, siteDate, stripLeadingDate } from './date'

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
