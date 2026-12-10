import { createContext, useContext, type ReactNode } from 'react'
import { useParams } from '@tanstack/react-router'
import { toLocale } from '@nfsc/content'
import { IntlProvider } from '@/i18n/IntlProvider'
import Layout from './layout'

/**
 * True below a LocaleShell. Lives in its own module (not the route file) so
 * the route's code-split `component` and `notFoundComponent` chunks share
 * one context instance.
 */
const InShell = createContext(false)

/** Intl provider + header/footer layout for every `/$locale` page. */
export function LocaleShell({ children }: { children: ReactNode }) {
  // The default locale when the param is not a locale (404).
  const locale = toLocale(useParams({ strict: false }).locale ?? '')
  return (
    <InShell.Provider value={true}>
      <IntlProvider locale={locale}>
        <div className="flex w-full">
          <Layout>{children}</Layout>
        </div>
      </IntlProvider>
    </InShell.Provider>
  )
}

/** Wraps in a LocaleShell unless already inside one. */
export function EnsureLocaleShell({ children }: { children: ReactNode }) {
  if (useContext(InShell)) return children
  return <LocaleShell>{children}</LocaleShell>
}
