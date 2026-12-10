import { createFileRoute, notFound, Outlet } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslations } from 'use-intl'
import { isLocale, toLocale } from '@nfsc/content'
import { ButtonLink } from '@/components/button'
import Layout from '@/components/layout'
import { IntlProvider } from '@/i18n/IntlProvider'
import { useLocale } from '@/i18n/useLocale'
import { notFoundTitle, siteHead } from '@/lib/seo'
import { hasNotFound, pageHeaders } from '@/lib/cache'
import { exactPage } from '@/lib/link'

export const Route = createFileRoute('/$locale')({
  // Narrow `locale` to a supported locale once, for this route and every
  // child. Anything else (/fr, /abc) is a 404, not a redirect to /en: a
  // redirect would make every typo look like the home page to search
  // engines. Variant spellings (/EN, /zh-TW) were already 301'd by the
  // request middleware (canonicalPath).
  params: {
    parse: ({ locale }) => {
      if (!isLocale(locale)) throw notFound()
      return { locale }
    },
    stringify: ({ locale }) => ({ locale }),
  },
  // Also the home page's tags: `/$locale/` has no head(), so og:url stays
  // `/{locale}` even with ?category=.
  // On a 404 for an unknown locale this still runs, with the raw param.
  // A 404 renders this route's notFoundComponent, so it sets the 404 title.
  head: ({ params, matches }) => {
    const locale = toLocale(params.locale)
    return siteHead(
      locale,
      `/${locale}`,
      hasNotFound(matches) ? notFoundTitle(locale) : undefined,
    )
  },
  headers: pageHeaders,
  component: LocaleLayout,
  notFoundComponent: NotFound,
})

function Shell({ children }: { children: ReactNode }) {
  // The default locale when the param is not a locale (404).
  const locale = toLocale(Route.useParams().locale)
  return (
    <IntlProvider locale={locale}>
      <div className="flex w-full">
        <Layout>{children}</Layout>
      </div>
    </IntlProvider>
  )
}

function LocaleLayout() {
  return (
    <Shell>
      <Outlet />
    </Shell>
  )
}

// Rendered in place of LocaleLayout, so it supplies its own intl + layout shell.
function NotFound() {
  return (
    <Shell>
      <NotFoundContent />
    </Shell>
  )
}

function NotFoundContent() {
  const t = useTranslations('notFound')
  const locale = useLocale()
  return (
    <div className="flex flex-col items-center justify-center px-4 py-32 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-flag-900">404</h1>
      <p className="mt-4 text-base text-zinc-600">{t('title')}</p>
      <ButtonLink
        to="/$locale"
        params={{ locale }}
        activeOptions={exactPage}
        className="mt-8"
      >
        {t('backHome')}
      </ButtonLink>
    </div>
  )
}
