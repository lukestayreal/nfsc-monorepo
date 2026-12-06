/**
 * Version skew: a tab still running the previous deployment's JavaScript
 * talks to the new deployment. Two symptoms reach the client:
 * - a server function the old page calls no longer exists under its old id
 *   (TanStack Start: "Server function info not found for <id>");
 * - a lazily loaded JS chunk the old page asks for was replaced (Vite's
 *   dynamic-import errors, worded differently per browser).
 * A full page load fetches the new version and fixes both.
 */
const SKEW_PATTERNS = [
  /Server function info not found/i,
  /Failed to fetch dynamically imported module/i, // Chromium
  /error loading dynamically imported module/i, // Firefox
  /Importing a module script failed/i, // Safari
  /Unable to preload CSS/i, // Vite CSS preload
]

export function isVersionSkewError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : typeof (error as { message?: unknown })?.message === 'string'
          ? (error as { message: string }).message
          : ''
  return SKEW_PATTERNS.some((re) => re.test(message))
}

const STORAGE_KEY = 'wimg:skew-reload-at'
/** A second skew error this soon after our reload is a real failure: stop. */
const RELOAD_GUARD_MS = 30_000

type ReloadDeps = {
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
  reload?: () => void
  now?: () => number
}

/**
 * Reload the page once to pick up the new deployment. Returns false (and
 * does nothing) if we already reloaded for this within the guard window, so
 * a genuinely broken server function can't cause a reload loop.
 */
export function reloadOnceForSkew({
  storage = safeSessionStorage(),
  reload = () => window.location.reload(),
  now = Date.now,
}: ReloadDeps = {}): boolean {
  const t = now()
  try {
    const last = Number(storage?.getItem(STORAGE_KEY))
    if (last && t - last < RELOAD_GUARD_MS) return false
    storage?.setItem(STORAGE_KEY, String(t))
  } catch {
    // Storage blocked (private mode etc.): without the guard, don't risk a loop.
    return false
  }
  if (!storage) return false
  reload()
  return true
}

function safeSessionStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}
