import { LocaleEnum, defaultLocale, isLocale } from '@nfsc/content'

/**
 * Pick a supported locale from an Accept-Language header.
 * Entries are ranked by q (stable for ties); the primary language subtag of
 * each is matched against the supported locales. Falls back to `en`.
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
    const primary = tag.split('-')[0]
    if (isLocale(primary)) return primary
  }
  return defaultLocale
}
