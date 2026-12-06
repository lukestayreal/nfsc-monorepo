import { describe, expect, it } from 'vitest'
import { messages } from './messages'

const keys = (obj: object, prefix = ''): string[] =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  )

describe('messages', () => {
  const en = keys(messages.en).sort()
  it.each(Object.keys(messages))('%s has the same keys as en', (locale) => {
    expect(keys(messages[locale as keyof typeof messages]).sort()).toEqual(en)
  })
})
