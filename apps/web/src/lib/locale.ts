import { LocaleEnum, defaultLocale, isLocale } from '@nfsc/content'

// Traditional-script regions when a `zh` tag carries no explicit script.
const HANT_REGIONS = new Set(['tw', 'hk', 'mo'])

/** Map one lowercased BCP 47 tag to a supported locale, if any. */
function matchTag(tag: string): LocaleEnum | undefined {
  const [primary, ...rest] = tag.split('-')
  if (primary === 'zh') {
    if (rest.includes('hant')) return LocaleEnum.zhHant
    if (rest.includes('hans')) return LocaleEnum.zh
    return rest.some((s) => HANT_REGIONS.has(s))
      ? LocaleEnum.zhHant
      : LocaleEnum.zh
  }
  return isLocale(primary) ? primary : undefined
}

/**
 * Pick a supported locale from an Accept-Language header.
 * Entries are ranked by q (stable for ties). `zh` goes to Traditional for a
 * Hant script or a TW/HK/MO region, otherwise Simplified; other tags match on
 * their primary language subtag. Falls back to `en`.
 */
export function pickLocale(
  acceptLanguage: string | null | undefined,
): LocaleEnum {
  if (!acceptLanguage) return defaultLocale

  const ranked = acceptLanguage
    .split(',')
    .map((part, index) => {
      const [tag = '', ...params] = part.trim().split(';')
      const qParam = params
        .map((p) => p.trim())
        .find((p) => p.toLowerCase().startsWith('q='))
      const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1
      return { tag: tag.trim().toLowerCase(), q: Number.isNaN(q) ? 0 : q, index }
    })
    .filter((e) => e.tag && e.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index)

  for (const { tag } of ranked) {
    const match = matchTag(tag)
    if (match) return match
  }
  return defaultLocale
}
