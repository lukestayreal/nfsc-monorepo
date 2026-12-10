import { type SchemaTypeDefinition } from 'sanity'

import { blockContentType } from './blockContentType'
import { categoryType } from './categoryType'
import { postType } from './postType'
import { authorType } from './authorType'
import { commentType } from './commentType'
import { relatedSiteType } from './relatedSiteType'
import { DatetimePrecisionType } from './datetimePrecisionTyp'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    blockContentType,
    categoryType,
    postType,
    authorType,
    commentType,
    relatedSiteType,
    DatetimePrecisionType,
  ],
}
