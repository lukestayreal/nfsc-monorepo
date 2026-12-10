/**
 * `activeOptions` for links to a page (not a section of the site).
 *
 * By default the router marks a link active when its path is a *prefix* of
 * the current one, so a link to `/en` would get `aria-current="page"` on
 * every `/en/...` page. Match the path exactly, ignoring the query string
 * (`/en?category=x` is still the timeline).
 */
export const exactPage = { exact: true, includeSearch: false } as const

/** Site navigation, in the header and the footer. `label` is a `header.*` message. */
export const NAV_LINKS = [
  { to: '/$locale', label: 'home' },
  { to: '/$locale/about-miles', label: 'aboutMilesGuo' },
] as const
