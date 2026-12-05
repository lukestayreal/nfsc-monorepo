import { describe, expect, it } from 'vitest'
import { LocaleEnum } from '@nfsc/content'
import { displayDate, siteDate } from './date'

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
  })
  it('siteDate year is the UTC year', () => {
    expect(siteDate('2024-01-01T02:00:00Z').year()).toBe(2024)
  })
  it('handles null', () => {
    expect(displayDate(LocaleEnum.en, null)).toBe('Invalid date')
    expect(displayDate(LocaleEnum.zhHant, null)).toBe('沒有日期')
  })
})

describe('test environment', () => {
  it('runs in a non-UTC time zone', () => {
    expect(new Date('2024-03-01T02:00:00Z').getDate()).toBe(29)
  })
})
