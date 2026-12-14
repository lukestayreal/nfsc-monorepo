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
      unset: ['city'],
    })
  })
  it('covers exactly the time and place fields', () => {
    expect(EVENT_SYNC_FIELDS).toEqual([
      'publishedAt',
      'happenedAtPrecision',
      'timeZone',
      'city',
    ])
  })
  it('unsets everything for a document with none of them', () => {
    expect(eventSyncPatch({})).toEqual({ set: {}, unset: [...EVENT_SYNC_FIELDS] })
  })
})
