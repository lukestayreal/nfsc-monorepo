import { defineQuery } from 'groq'

export const RELATED_SITES_QUERY =
  defineQuery(`*[_type=='relatedSite' && defined(url)]|order(order asc, name asc){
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
  }`)
