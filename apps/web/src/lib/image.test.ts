import { describe, expect, it } from 'vitest'
import { shareImageUrl } from './image'

describe('shareImageUrl', () => {
  it('crops to 1200x630 jpg without auto=format', () => {
    const url = shareImageUrl({
      asset: { _ref: 'image-abc123-1280x720-png' },
    })
    for (const p of ['w=1200', 'h=630', 'fit=crop', 'fm=jpg', 'q=80'])
      expect(url).toContain(p)
    expect(url).not.toContain('auto=format')
  })
})
