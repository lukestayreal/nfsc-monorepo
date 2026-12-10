import { defineQuery } from 'groq'

// Categories with no posts are left out, so an empty one stays hidden from
// the timeline filters until its first post is published.
export const CATEGORIES_QUERY =
  defineQuery(`*[_type=='category' && count(*[_type=='post' && references(^._id)]) > 0]|order(title asc){
    "title": coalesce(title[language == $language][0].value, title[language == $fallback][0].value),
    "slug":slug.current
  }`)
