import createImageUrlBuilder from '@sanity/image-url'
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
