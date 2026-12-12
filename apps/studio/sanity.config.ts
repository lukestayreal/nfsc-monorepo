import { LocaleEnum } from '@nfsc/content'
import { documentInternationalization } from '@sanity/document-internationalization'
import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { internationalizedArray } from 'sanity-plugin-internationalized-array'
import { markdownSchema } from 'sanity-plugin-markdown'
import { SyncEventFieldsAction } from './actions/syncEventFields'

import { apiVersion, dataset, projectId } from './env'
import { schema } from './schemaTypes'
import { structure } from './structure'

export default defineConfig({
  projectId,
  dataset,
  schema,
  document: {
    actions: (prev, context) =>
      context.schemaType === 'post' ? [...prev, SyncEventFieldsAction] : prev,
  },
  plugins: [
    structureTool({ structure }),
    visionTool({ defaultApiVersion: apiVersion }),
    markdownSchema(),
    documentInternationalization({
      supportedLanguages: [
        { id: LocaleEnum.en, title: 'English' },
        { id: LocaleEnum.zh, title: '简体中文' },
        { id: LocaleEnum.zhHant, title: '繁體中文' },
        { id: LocaleEnum.ja, title: '日本語' },
        { id: LocaleEnum.ko, title: '한국어' },
        { id: LocaleEnum.es, title: 'Español' },
      ],
      schemaTypes: ['post'],
    }),
    internationalizedArray({
      languages: [
        { id: LocaleEnum.en, title: 'English' },
        { id: LocaleEnum.zh, title: '简体中文' },
        { id: LocaleEnum.zhHant, title: '繁體中文' },
        { id: LocaleEnum.ja, title: '日本語' },
        { id: LocaleEnum.ko, title: '한국어' },
        { id: LocaleEnum.es, title: 'Español' },
      ],
      defaultLanguages: ['en'],
      fieldTypes: ['string'],
    }),
  ],
})
