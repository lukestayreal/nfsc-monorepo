// Server-only: the OpenCC dictionaries stay out of the client bundle.
import * as OpenCC from 'opencc-js/cn2t'
import { LocaleEnum } from '@nfsc/content'

// Simplified -> Traditional (Taiwan): characters and their variants, without
// rewriting vocabulary (`twp` would also swap mainland terms for Taiwan ones).
const cn2tw = OpenCC.Converter({ from: 'cn', to: 'tw' })

/**
 * Convert every Chinese string in Sanity data to Traditional.
 * - Objects already written in Traditional (`language: 'zh-hant'`) are kept
 *   as they are: hand-written translations win.
 * - Converted documents get `language: 'zh-hant'`, so the page no longer
 *   marks them as Simplified.
 * - `_`-prefixed keys (ids, refs, types) and slugs are never touched.
 */
export function toTraditional<T>(value: T): T {
  if (typeof value === 'string') return cn2tw(value) as T
  if (Array.isArray(value)) return value.map(toTraditional) as T
  if (value === null || typeof value !== 'object') return value

  const obj = value as Record<string, unknown>
  if (obj.language === LocaleEnum.zhHant) return value

  const out: Record<string, unknown> = {}
  for (const [key, v] of Object.entries(obj)) {
    if (key.startsWith('_') || key === 'slug') out[key] = v
    else if (key === 'language' && v === LocaleEnum.zh) out[key] = LocaleEnum.zhHant
    else out[key] = toTraditional(v)
  }
  return out as T
}

/** Script-convert Sanity data for `locale`; only zh-hant needs it. */
export const forLocale = <T>(locale: LocaleEnum, value: T): T =>
  locale === LocaleEnum.zhHant ? toTraditional(value) : value
