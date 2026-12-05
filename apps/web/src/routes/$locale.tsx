import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslations } from 'use-intl'
import { defaultLocale, isLocale } from '@nfsc/content'
import { ButtonLink } from '@/components/button'
import Layout from '@/components/layout'
import { IntlProvider } from '@/i18n/IntlProvider'
import { siteHead } from '@/lib/seo'
import { pageHeaders } from '@/lib/cache'
import { exactPage } from '@/lib/link'

export const Route = createFileRoute('/$locale')({
  // Narrow `locale` to 'en' | 'zh' once, for this route and every child.
  // Unknown locales go to /en (same as before).
  params: {
    parse: ({ locale }) => {
      if (!isLocale(locale)) {
        throw redirect({ to: '/$locale', params: { locale: defaultLocale } })
      }
      return { locale }
    },
    stringify: ({ locale }) => ({ locale }),
  },
  // Also the home page's tags: `/$locale/` has no head(), so og:url stays
  // `/{locale}` even with ?category=.
  head: ({ params }) => siteHead(params.locale, `/${params.locale}`),
  headers: pageHeaders,
  component: LocaleLayout,
  notFoundComponent: NotFound,
})

function Shell({ children }: { children: ReactNode }) {
  const { locale } = Route.useParams()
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
  return (
    <>
      <div className="flex flex-col items-center justify-center px-4 py-32 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-flag-900">404</h1>
        <p className="mt-4 text-base text-zinc-600">{t('title')}</p>
        <ButtonLink
          from="/$locale"
          to="/$locale"
          activeOptions={exactPage}
          className="mt-8"
        >
          {t('backHome')}
        </ButtonLink>
      </div>
    </>
  )
}
