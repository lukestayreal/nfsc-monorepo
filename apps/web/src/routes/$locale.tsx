import { createFileRoute, notFound, Outlet } from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import { isLocale, toLocale } from '@nfsc/content'
import { ButtonLink } from '@/components/button'
import { EnsureLocaleShell, LocaleShell } from '@/components/locale-shell'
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

function LocaleLayout() {
  return (
    <LocaleShell>
      <Outlet />
    </LocaleShell>
  )
}

// An unknown locale (/fr) renders this in place of LocaleLayout, so it needs
// its own intl + layout shell; a missing page under a valid locale (/zh/nope)
// renders it inside LocaleLayout's Outlet, which already has one.
function NotFound() {
  return (
    <EnsureLocaleShell>
      <NotFoundContent />
    </EnsureLocaleShell>
  )
}

function NotFoundContent() {
  const t = useTranslations('notFound')
  const locale = useLocale()
  return (
    <div className="relative isolate flex flex-col items-center justify-center overflow-hidden px-4 py-32 text-center">
      <div aria-hidden="true" className="bg-hero absolute inset-0 -z-10" />
      <h1 className="text-ink font-serif text-7xl font-bold tracking-tight sm:text-8xl">
        404
      </h1>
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
