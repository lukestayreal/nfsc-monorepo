import { LocaleEnum } from '@nfsc/content'
import en from './messages/en.json'
import zh from './messages/zh.json'
import zhHant from './messages/zh-hant.json'
import ja from './messages/ja.json'
import ko from './messages/ko.json'
import es from './messages/es.json'

export const messages = {
  [LocaleEnum.en]: en,
  [LocaleEnum.zh]: zh,
  [LocaleEnum.zhHant]: zhHant,
  [LocaleEnum.ja]: ja,
  [LocaleEnum.ko]: ko,
  [LocaleEnum.es]: es,
} as const

/** `a.b.c` looked up in the English messages, if it is a string there. */
export function englishMessage(path: string): string | undefined {
  let node: unknown = messages[LocaleEnum.en]
  for (const part of path.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined
    node = (node as Record<string, unknown>)[part]
  }
  return typeof node === 'string' ? node : undefined
}
