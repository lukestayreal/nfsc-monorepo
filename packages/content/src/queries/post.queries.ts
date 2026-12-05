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
    "title": title[language == $language][0].value,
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
    "title": title[language == $language][0].value,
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

// Post page neighbours, without loading the whole timeline.
// previous/next follow timeline order (publishedAt asc, ties broken by _id);
// related = newest posts sharing $categorySlug, over-fetched by 2 so the
// caller can drop previous/next and still show 3.
export const POST_NEIGHBOURS_QUERY = defineQuery(`{
  "previous": *[
    _type == "post" && language == $language && defined(slug.current)
    && (dateTime(publishedAt) < dateTime($publishedAt)
      || (publishedAt == $publishedAt && _id < $id))
  ]|order(publishedAt desc, _id desc)[0]{
    title,
    "slug": slug.current,
    publishedAt,
  },
  "next": *[
    _type == "post" && language == $language && defined(slug.current)
    && (dateTime(publishedAt) > dateTime($publishedAt)
      || (publishedAt == $publishedAt && _id > $id))
  ]|order(publishedAt asc, _id asc)[0]{
    title,
    "slug": slug.current,
    publishedAt,
  },
  "related": *[
    _type == "post" && language == $language && defined(slug.current)
    && slug.current != $slug
    && $categorySlug in categories[]->slug.current
  ]|order(publishedAt desc)[0...5]{
    title,
    "slug": slug.current,
    publishedAt,
  },
}`)
