import { defineQuery } from 'groq'

export const FEATURED_POSTS_QUERY =
  defineQuery(`*[_type=='post' && isFeatured==true && language == $language] | order(publishedAt desc)[0...$quantity]{
    title,
    'slug':slug.current,
    language,
    publishedAt,
    mainImage,
    excerpt,
    author->{
        name, image
    }
}`)

export const ALL_POSTS_QUERY = defineQuery(`*[
  _type == "post" && language == $language
]|order(publishedAt desc)[0...$quantity]{
  title,
  "slug": slug.current,
  language,
  publishedAt,
  excerpt,
  author->{
    name,
    image,
  },
}`)

export const POST_QUERY =
  defineQuery(`*[_type=='post' && slug.current == $slug && language == $language][0]{
  publishedAt,
  title,
  mainImage,
  excerpt,
  body,
  markdown,
  _id,
  author->{
    name,
    image,
  },
  categories[]->{
    "title": title[_key == $language || language == $language][0].value,
    "slug": slug.current,
  }
}`)

export const CATEGORY_POST = defineQuery(`*[
  _type == "post"
  && select(defined($categorySlug) => $categorySlug in categories[]->slug.current, true)
  && language == $language
]|order(publishedAt desc){
  title,
  "slug": slug.current,
  language,
  publishedAt,
  excerpt,
  author->{
    name,
    image,
  },
}`)

export const GET_OTHERS_POSTS_QUERY = defineQuery(`*[
  _type == "post"
  && defined(slug.current)
  && slug.current != $currentSlug
  && language == $language
]|order(publishedAt desc)[0...$quantity]{
  publishedAt,
  title,
  mainImage,
  excerpt,
  body,
  slug,
  author->{
    name,
    image,
  },
  categories[]->{
    "title": title[_key == $language || language == $language][0].value,
    "slug": slug.current,
  }
}`)

export const FEED_POSTS_QUERY = defineQuery(`*[
  _type == "post" && language == $language
]|order(publishedAt desc)[0...50]{
  title,
  "slug": slug.current,
  publishedAt,
  excerpt
}`)
