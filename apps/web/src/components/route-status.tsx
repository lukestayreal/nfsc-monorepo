import { useParams, useRouter } from '@tanstack/react-router'
import { defaultLocale, isLocale } from '@nfsc/content'
import { messages } from '@/i18n/messages'

// Read messages directly (not useTranslations): these can render above the
// locale layout's IntlProvider.
function useStatusText() {
  const { locale } = useParams({ strict: false })
  const loc = isLocale(locale) ? locale : defaultLocale
  return { locale: loc, t: messages[loc].status }
}

/** Shown in place of a route while its loader is slow (client navigation). */
export function RoutePending() {
  const { t } = useStatusText()
  return (
    <div role="status" className="flex justify-center px-4 py-32">
      <span
        aria-hidden="true"
        className="size-6 animate-spin rounded-full border-2 border-zinc-200 border-t-zinc-600"
      />
      <span className="sr-only">{t.loading}</span>
    </div>
  )
}

/** Shown in place of a route whose loader or render threw. */
export function RouteError() {
  const router = useRouter()
  const { locale, t } = useStatusText()
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center px-4 py-32 text-center"
    >
      <h1 className="text-2xl font-bold tracking-tight text-zinc-800">
        {t.errorTitle}
      </h1>
      <p className="mt-4 text-base text-zinc-600">{t.errorBody}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => router.invalidate()}
          className="inline-flex min-h-11 items-center rounded-md bg-zinc-800 px-4 py-2 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-700"
        >
          {t.retry}
        </button>
        {/* Plain link: a full reload also recovers from a broken client state. */}
        <a
          href={`/${locale}`}
          className="inline-flex min-h-11 items-center rounded-md bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-100"
        >
          {t.backHome}
        </a>
      </div>
    </div>
  )
}
