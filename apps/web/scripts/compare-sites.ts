/**
 * Compare SEO-relevant output of the old (Next.js) and new (TanStack Start) site.
 *
 * Usage: tsx scripts/compare-sites.ts <oldBase> <newBase>
 * Exits 1 on any unexpected difference.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const FIELDS = [
  'status',
  'title',
  'description',
  'og:title',
  'og:description',
  'og:image',
  'twitter:card',
] as const
type Field = (typeof FIELDS)[number]
type Snapshot = Record<Field, string | null>

/** Expected differences: path -> fields that may differ (or '*' for all). */
const KNOWN_DIFFS: Record<string, Field[] | '*'> = {
  // Old "/" redirected to /en; new "/" is the language entry (redirect/landing)
  '/': '*',
  // RSS feed is new; old site had none
  '/feed.xml': '*',
  // Template pages removed in the new site: 301 -> /$locale
  '/en/about-us': '*',
  '/en/articles': '*',
  '/en/projects': '*',
  '/en/uses': '*',
  '/en/login': '*',
}

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'))
  return m ? (m[2] ?? m[3] ?? '') : null
}

function decode(s: string) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .trim()
}

function meta(html: string, key: 'name' | 'property', value: string) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if (attr(tag, key) === value) {
      const c = attr(tag, 'content')
      return c === null ? null : decode(c)
    }
  }
  return null
}

function parse(status: number, html: string): Snapshot {
  const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  return {
    status: String(status),
    title: t ? decode(t[1]) : null,
    description: meta(html, 'name', 'description'),
    'og:title': meta(html, 'property', 'og:title'),
    'og:description': meta(html, 'property', 'og:description'),
    'og:image': meta(html, 'property', 'og:image'),
    'twitter:card': meta(html, 'name', 'twitter:card'),
  }
}

async function snap(base: string, path: string): Promise<Snapshot> {
  const res = await fetch(base + path, { redirect: 'follow', signal: AbortSignal.timeout(30_000) })
  return parse(res.status, await res.text())
}

/** Resolve apex -> www style host redirects once, so paths compare cleanly. */
async function resolveBase(base: string) {
  const res = await fetch(base, { redirect: 'manual', signal: AbortSignal.timeout(30_000) })
  const loc = res.headers.get('location')
  if (res.status >= 300 && res.status < 400 && loc) {
    const u = new URL(loc, base)
    return u.origin
  }
  return base.replace(/\/$/, '')
}

async function main() {
  const [oldArg, newArg] = process.argv.slice(2)
  if (!oldArg || !newArg) {
    console.error('Usage: tsx scripts/compare-sites.ts <oldBase> <newBase>')
    process.exit(2)
  }
  const oldBase = await resolveBase(oldArg)
  const newBase = newArg.replace(/\/$/, '')
  const dir = dirname(fileURLToPath(import.meta.url))
  const paths = readFileSync(join(dir, 'compare-paths.txt'), 'utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))

  let unexpected = 0
  for (const p of paths) {
    const [a, b] = await Promise.all([snap(oldBase, p), snap(newBase, p)])
    const diffs = FIELDS.filter((f) => a[f] !== b[f])
    if (!diffs.length) {
      console.log(`OK    ${p}`)
      continue
    }
    const known = KNOWN_DIFFS[p]
    if (known === '*' || (known && diffs.every((f) => known.includes(f)))) {
      console.log(`KNOWN ${p}  (${diffs.join(', ')})`)
      continue
    }
    unexpected++
    console.log(`DIFF  ${p}`)
    for (const f of diffs) {
      console.log(`  ${f}\n    old: ${a[f]}\n    new: ${b[f]}`)
    }
  }
  console.log(
    unexpected ? `\n${unexpected} path(s) with unexpected differences` : '\nNo unexpected differences',
  )
  process.exit(unexpected ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(2)
})
