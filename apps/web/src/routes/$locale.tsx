import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { isLocale } from '@nfsc/content'
import Layout from '@/components/layout'
import { IntlProvider } from '@/i18n/IntlProvider'
import { siteHead } from '@/lib/seo'
import { PAGE_CACHE_CONTROL } from '@/lib/cache'

export const Route = createFileRoute('/$locale')({
  beforeLoad: ({ params }) => {
    if (!isLocale(params.locale)) {
      throw redirect({ to: '/$locale', params: { locale: 'en' } })
    }
  },
  head: ({ params }) =>
    isLocale(params.locale) ? siteHead(params.locale) : {},
  headers: () => ({ 'cache-control': PAGE_CACHE_CONTROL }),
  component: LocaleLayout,
})

function LocaleLayout() {
  const { locale } = Route.useParams()
  if (!isLocale(locale)) return null
  return (
    <IntlProvider locale={locale}>
      <div className="flex w-full">
        <Layout>
          <Outlet />
        </Layout>
      </div>
    </IntlProvider>
  )
}
