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
  // Share-preview spec (2026-12-04): new share image + site description
  ...Object.fromEntries(
    [
      '/en',
      '/zh',
      '/en?category=himalaya-exchange-coin',
      '/zh?category=new-federal-state-of-china',
      '/en/about-miles',
      '/zh/about-miles',
      '/en/category/himalaya-exchange-coin',
      '/en/category/new-federal-state-of-china',
      '/zh/category/himalaya-exchange-coin',
      '/zh/category/new-federal-state-of-china',
      // Real 404s render under the $locale head on both sites
      '/en/post/this-post-does-not-exist',
    ].map((p) => [p, ['description', 'og:description', 'og:image'] as Field[]]),
  ),
  ...Object.fromEntries(
    [
      '/en/post/covid-19-virus-is-originated-from-wuhan-lab-its-biological-weapon',
      '/en/post/miles-guo-revealed-that-the-financial-and-monetary-war-launched-by-the-ccp-against-the-west-will-begin-in-full-swing',
      '/en/post/xi-jinping-asked-president-trump-to-deport-miles-guo-back-to-china-at-mar-a-lago',
      '/zh/post/miles-guo-was-arrested-by-the-ccp-for-supporting-the-1989-64-student-movement',
      '/zh/post/hydroxychloroquine-sulfate-is-effective-in-preventing-and-treating-covid-19-miles-guo',
      '/zh/post/miles-guo-was-publicly-slandered-by-the-wall-street-journal-to-be-a-double-agent',
    ].map((p) => [p, ['og:image'] as Field[]]),
  ),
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
