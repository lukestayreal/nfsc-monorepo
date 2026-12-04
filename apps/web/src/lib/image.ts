import createImageUrlBuilder from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url'

// Public vars only; this module is safe for the client bundle and must never
// import sanity.server.ts.
const builder = createImageUrlBuilder({
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID as string,
  dataset: import.meta.env.VITE_SANITY_DATASET as string,
})

export const urlFor = (source: SanityImageSource) => builder.image(source)
