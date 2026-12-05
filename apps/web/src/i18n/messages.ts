import { LocaleEnum } from '@nfsc/content'
import en from './messages/en.json'
import zh from './messages/zh.json'
import zhHant from './messages/zh-hant.json'

export const messages = {
  [LocaleEnum.en]: en,
  [LocaleEnum.zh]: zh,
  [LocaleEnum.zhHant]: zhHant,
} as const
