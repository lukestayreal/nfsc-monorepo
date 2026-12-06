import { LocaleEnum } from '@nfsc/content'
import en from './messages/en.json'
import zh from './messages/zh.json'
import zhHant from './messages/zh-hant.json'
import ja from './messages/ja.json'

export const messages = {
  [LocaleEnum.en]: en,
  [LocaleEnum.zh]: zh,
  [LocaleEnum.zhHant]: zhHant,
  [LocaleEnum.ja]: ja,
} as const
