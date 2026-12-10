/// <reference types="vite/client" />
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  useParams,
} from '@tanstack/react-router'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { toLocale } from '@nfsc/content'
import { useEffect, type ReactNode } from 'react'
import { reloadOnceForSkew } from '@/lib/skew'
import { langTag } from '@/lib/locale'
import { pageHeaders } from '@/lib/cache'
import { ogLocaleAlternates } from '@/lib/seo'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'apple-mobile-web-app-title', content: 'WiMG' },
    ],
    links: [
      { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
      { rel: 'icon', href: '/icon0.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/icon1.png', type: 'image/png' },
      { rel: 'apple-touch-icon', href: '/apple-icon.png' },
      { rel: 'manifest', href: '/manifest.json' },
      { rel: 'stylesheet', href: appCss },
      {
        rel: 'stylesheet',
        href: 'https://api.fontshare.com/css?f%5B%5D=switzer@400,500,600,700&display=swap',
      },
      // Serif for headings and years: reads as a record, not a campaign.
      // Google Fonts serves CJK in unicode-range slices, so a page only
      // downloads the glyphs it shows.
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@600;700&family=Noto+Serif+TC:wght@600;700&display=swap',
      },
    ],
  }),
  // So a 404 the router answers above any leaf (unknown /{locale}) is never
  // cached; pageHeaders looks at every match.
  headers: pageHeaders,
  component: () => (
    <RootDocument>
      <Outlet />
    </RootDocument>
  ),
})

/**
 * Vite fires this when a lazily loaded chunk fails to load, typically because
 * a deploy replaced it while this tab was open. Reload once to the new version.
 */
function useReloadOnStaleChunk() {
  useEffect(() => {
    const onPreloadError = (event: Event) => {
      if (reloadOnceForSkew()) event.preventDefault()
    }
    window.addEventListener('vite:preloadError', onPreloadError)
    return () => window.removeEventListener('vite:preloadError', onPreloadError)
  }, [])
}

function RootDocument({ children }: { children: ReactNode }) {
  const locale = toLocale(useParams({ strict: false }).locale)
  useReloadOnStaleChunk()
  return (
    <html
      lang={langTag(locale)}
      className="h-full antialiased"
    >
      <head>
        <HeadContent />
        {ogLocaleAlternates(locale).map((content) => (
          <meta key={content} property="og:locale:alternate" content={content} />
        ))}
      </head>
      <body className="flex min-h-full overflow-x-hidden bg-white antialiased">
        {children}
        <Analytics />
        <SpeedInsights />
        <Scripts />
      </body>
    </html>
  )
}
