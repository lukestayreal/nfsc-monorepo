// Strip whitespace and punctuation (ASCII + CJK) so "标题" and "标题。" compare equal.
const normalize = (s: string) =>
  s.replace(/[\s\p{P}\p{S}]/gu, '').toLowerCase()

/**
 * True when `text` (an excerpt or a short body) only repeats `title`, maybe
 * with a date or a few extra characters around it. Such text is hidden so
 * the same sentence isn't shown twice.
 */
export const repeatsTitle = (
  title: string | null | undefined,
  text: string | null | undefined,
  slack = 16,
) => {
  const t = normalize(title ?? '')
  const x = normalize(text ?? '')
  if (!x) return true
  if (!t) return false
  return x.includes(t) && x.length - t.length <= slack
}
