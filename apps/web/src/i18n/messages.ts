import { LocaleEnum } from '@nfsc/content'
import en from './messages/en.json'
import zh from './messages/zh.json'

export const messages = { [LocaleEnum.en]: en, [LocaleEnum.zh]: zh } as const
