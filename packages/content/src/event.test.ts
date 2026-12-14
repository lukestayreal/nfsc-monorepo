import { describe, expect, it } from 'vitest'
import { EVENT_SYNC_FIELDS, eventSyncPatch } from './event'

describe('eventSyncPatch', () => {
  it('copies every set field and unsets the empty ones', () => {
    expect(
      eventSyncPatch({
        _id: 'a',
        title: 'not copied',
        publishedAt: '2020-06-04T13:24:00Z',
        happenedAtPrecision: 'time',
        timeZone: 'newYork',
        city: null,
      }),
    ).toEqual({
      set: {
        publishedAt: '2020-06-04T13:24:00Z',
        happenedAtPrecision: 'time',
        timeZone: 'newYork',
      },
      unset: ['city', 'newsCoverage'],
    })
  })
  it('covers exactly the time, place and news fields', () => {
    expect(EVENT_SYNC_FIELDS).toEqual([
      'publishedAt',
      'happenedAtPrecision',
      'timeZone',
      'city',
      'newsCoverage',
    ])
  })
  it('copies news coverage and unsets an empty list', () => {
    const news = [{ _key: 'k', outlet: 'NPR', title: 't', url: 'https://npr.org' }]
    expect(eventSyncPatch({ newsCoverage: news }).set.newsCoverage).toBe(news)
    expect(eventSyncPatch({ newsCoverage: [] }).unset).toContain('newsCoverage')
  })
  it('unsets everything for a document with none of them', () => {
    expect(eventSyncPatch({})).toEqual({ set: {}, unset: [...EVENT_SYNC_FIELDS] })
  })
})
