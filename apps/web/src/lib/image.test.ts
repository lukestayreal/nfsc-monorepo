import { describe, expect, it } from 'vitest'
import { imageDimensions, imageSrcSet, shareImageUrl } from './image'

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

describe('imageDimensions / imageSrcSet', () => {
  const img = { asset: { _ref: 'image-abc123-1280x720-png' } }
  it('reads width and height from the asset ref', () => {
    expect(imageDimensions(img)).toEqual({ width: 1280, height: 720 })
    expect(imageDimensions({ asset: { _ref: 'nope' } })).toBeUndefined()
    expect(imageDimensions(null)).toBeUndefined()
  })
  it('caps srcset widths at the original width', () => {
    const set = imageSrcSet(img, [640, 960, 1280, 1920])
    expect(set.split(', ').map((s) => s.split(' ')[1])).toEqual([
      '640w',
      '960w',
      '1280w',
    ])
  })
})
