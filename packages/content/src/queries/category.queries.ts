import { defineQuery } from 'groq'

/**
 * The category listed first in the timeline filters, and the one the
 * timeline opens on (there is no "All" view).
 */
export const FIRST_CATEGORY = 'covid-19-virus-vaccine'

// Categories with no posts are left out, so an empty one stays hidden from
// the timeline filters until its first post is published. $first is pinned
// to the front; the rest keep their previous order.
export const CATEGORIES_QUERY =
  defineQuery(`*[_type=='category' && count(*[_type=='post' && references(^._id)]) > 0]|order(select(slug.current == $first => 0, 1), title asc){
    "title": coalesce(title[language == $language][0].value, title[language == $fallback][0].value),
    "slug":slug.current
  }`)
