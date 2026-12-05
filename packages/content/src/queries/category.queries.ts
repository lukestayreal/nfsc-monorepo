import { defineQuery } from 'groq'

export const CATEGORY_QUERY =
  defineQuery(`*[_type=='category' && slug.current == $slug][0]{
    "title": coalesce(title[language == $language][0].value, title[language == $fallback][0].value),
    "slug":slug.current
  }`)

export const CATEGORIES_QUERY =
  defineQuery(`*[_type=='category']|order(title asc){
    "title": coalesce(title[language == $language][0].value, title[language == $fallback][0].value),
    "slug":slug.current
  }`)
