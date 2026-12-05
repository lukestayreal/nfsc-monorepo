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
import { defaultLocale, isLocale } from '@nfsc/content'
import type { ReactNode } from 'react'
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
    ],
  }),
  component: () => (
    <RootDocument>
      <Outlet />
    </RootDocument>
  ),
})

function RootDocument({ children }: { children: ReactNode }) {
  const { locale } = useParams({ strict: false })
  return (
    <html
      lang={isLocale(locale) ? locale : defaultLocale}
      className="h-full antialiased"
    >
      <head>
        <HeadContent />
      </head>
      <body className="flex min-h-full overflow-x-hidden bg-zinc-50 antialiased">
        {children}
        <Analytics />
        <SpeedInsights />
        <Scripts />
      </body>
    </html>
  )
}
