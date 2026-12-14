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
    timeZone,
    happenedAtPrecision,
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
  timeZone,
  city,
  happenedAtPrecision,
  excerpt,
  "categories": categories[]->slug.current,
  author->{
    name,
    image,
  },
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
  timeZone,
  city,
  happenedAtPrecision,
  excerpt,
  "categories": categories[]->slug.current,
  author->{
    name,
    image,
  },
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

// The whole post page in one round trip: the post plus its timeline
// neighbours. `languages`: every language this slug exists in, for hreflang
// alternates. `^` is the post. previous/next follow timeline order
// (publishedAt asc, ties broken by _id); related = newest posts sharing the
// post's first category (relatedCategory), over-fetched by 2 so the caller
// can drop previous/next and still show 3.
export const POST_PAGE_QUERY =
  defineQuery(`*[_type=='post' && slug.current == $slug && language in [$language, $fallback]] | order(select(language == $language => 0, 1))[0]{
  language,
  "languages": *[_type == "post" && slug.current == ^.slug.current].language,
  publishedAt,
  timeZone,
  city,
  happenedAtPrecision,
  title,
  mainImage,
  excerpt,
  body,
  _id,
  author->{
    name,
    image,
  },
  categories[]->{
    "title": coalesce(title[language == $language][0].value, title[language == $fallback][0].value),
    "slug": slug.current,
  },
  "supportingSources": supportingSources[]->{
    _id,
    name,
    url,
    kind,
    topics,
    "description": coalesce(description[language == $language][0].value, description[language == $fallback][0].value),
    "people": people[]{
      name,
      "role": coalesce(role[language == $language][0].value, role[language == $fallback][0].value)
    }
  },
  "newsCoverage": newsCoverage[defined(url)]{_key, outlet, title, url, publishedAt},
  "relatedCategory": (categories[]->slug.current)[defined(@)][0],
  "previous": *[
    _type == "post" && (language == $language || (
      language == $fallback
      && !(_id in *[_type == "translation.metadata" && count(translations[language == $language && defined(value->_id)]) > 0].translations[].value._ref)
    )) && defined(slug.current)
    && (dateTime(publishedAt) < dateTime(^.publishedAt)
      || (publishedAt == ^.publishedAt && _id < ^._id))
  ]|order(publishedAt desc, _id desc)[0]{
    title,
    "slug": slug.current,
    publishedAt,
    timeZone,
    happenedAtPrecision,
  },
  "next": *[
    _type == "post" && (language == $language || (
      language == $fallback
      && !(_id in *[_type == "translation.metadata" && count(translations[language == $language && defined(value->_id)]) > 0].translations[].value._ref)
    )) && defined(slug.current)
    && (dateTime(publishedAt) > dateTime(^.publishedAt)
      || (publishedAt == ^.publishedAt && _id > ^._id))
  ]|order(publishedAt asc, _id asc)[0]{
    title,
    "slug": slug.current,
    publishedAt,
    timeZone,
    happenedAtPrecision,
  },
  "related": *[
    _type == "post" && (language == $language || (
      language == $fallback
      && !(_id in *[_type == "translation.metadata" && count(translations[language == $language && defined(value->_id)]) > 0].translations[].value._ref)
    )) && defined(slug.current)
    && slug.current != $slug
    && (^.categories[]->slug.current)[defined(@)][0] in categories[]->slug.current
  ]|order(publishedAt desc)[0...5]{
    title,
    "slug": slug.current,
    publishedAt,
    timeZone,
    happenedAtPrecision,
  },
}`)

// Every post slug with its language, for /sitemap.xml.
export const SITEMAP_POSTS_QUERY = defineQuery(`*[
  _type == "post" && defined(slug.current) && defined(language)
]{
  "slug": slug.current,
  language,
  _updatedAt
}`)
