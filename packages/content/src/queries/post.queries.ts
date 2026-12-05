import { defineQuery } from 'groq'

export const FEATURED_POSTS_QUERY =
  defineQuery(`*[_type=='post' && isFeatured==true && (language == $language || (
    language == $fallback
    && !(_id in *[_type == "translation.metadata" && count(translations[language == $language && defined(value->_id)]) > 0].translations[].value._ref)
  ))] | order(publishedAt desc)[0...$quantity]{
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
  _type == "post" && (language == $language || (
    language == $fallback
    && !(_id in *[_type == "translation.metadata" && count(translations[language == $language && defined(value->_id)]) > 0].translations[].value._ref)
  ))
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
  defineQuery(`*[_type=='post' && slug.current == $slug && language in [$language, $fallback]] | order(select(language == $language => 0, 1))[0]{
  language,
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
    "title": coalesce(title[language == $language][0].value, title[language == $fallback][0].value),
    "slug": slug.current,
  }
}`)

export const CATEGORY_POST = defineQuery(`*[
  _type == "post"
  && select(defined($categorySlug) => $categorySlug in categories[]->slug.current, true)
  && (language == $language || (
    language == $fallback
    && !(_id in *[_type == "translation.metadata" && count(translations[language == $language && defined(value->_id)]) > 0].translations[].value._ref)
  ))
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
  && (language == $language || (
    language == $fallback
    && !(_id in *[_type == "translation.metadata" && count(translations[language == $language && defined(value->_id)]) > 0].translations[].value._ref)
  ))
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
    "title": coalesce(title[language == $language][0].value, title[language == $fallback][0].value),
    "slug": slug.current,
  }
}`)

export const FEED_POSTS_QUERY = defineQuery(`*[
  _type == "post" && (language == $language || (
    language == $fallback
    && !(_id in *[_type == "translation.metadata" && count(translations[language == $language && defined(value->_id)]) > 0].translations[].value._ref)
  ))
]|order(publishedAt desc)[0...50]{
  title,
  "slug": slug.current,
  publishedAt,
  excerpt
}`)
