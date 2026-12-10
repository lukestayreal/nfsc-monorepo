import { createImageUrlBuilder } from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url'

// Public vars only; this module is safe for the client bundle and must never
// import sanity.server.ts.
const builder = createImageUrlBuilder({
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID as string,
  dataset: import.meta.env.VITE_SANITY_DATASET as string,
})

export const urlFor = (source: SanityImageSource) => builder.image(source)

// Resized, format-negotiated Sanity image URL. `w` should be ~2x the CSS
// display width. Share images use shareImageUrl instead.
export const imageUrl = (source: SanityImageSource, w: number) =>
  urlFor(source).width(w).fit('max').auto('format').url()

// og:image / twitter:image: fixed 1200x630 JPG, cropped around the editor's
// hotspot. No auto('format'): crawlers must get the JPG we declare.
export const shareImageUrl = (source: SanityImageSource) =>
  urlFor(source).width(1200).height(630).fit('crop').format('jpg').quality(80).url()

// Original pixel size, read from the asset id (`image-<hash>-<w>x<h>-<ext>`).
// Lets <img> reserve the right aspect ratio and keeps srcset from asking for
// widths larger than the original.
export const imageDimensions = (
  source: { asset?: { _ref?: string } | null } | null | undefined,
): { width: number; height: number } | undefined => {
  const match = source?.asset?._ref?.match(/-(\d+)x(\d+)-[a-z0-9]+$/)
  if (!match) return undefined
  return { width: Number(match[1]), height: Number(match[2]) }
}

// srcset for responsive images; widths above the original are dropped (the
// original's own width is added instead) since fit=max never upscales.
export const imageSrcSet = (
  source: SanityImageSource & { asset?: { _ref?: string } | null },
  widths: number[],
) => {
  const max = imageDimensions(source)?.width
  const ws = max
    ? [...new Set(widths.map((w) => Math.min(w, max)))]
    : widths
  return ws.map((w) => `${imageUrl(source, w)} ${w}w`).join(', ')
}
