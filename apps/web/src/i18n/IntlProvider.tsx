import type { ReactNode } from 'react'
import type { LocaleEnum } from '@nfsc/content'
import { IntlErrorCode, IntlProvider as UseIntlProvider } from 'use-intl'
import { messages } from './messages'

export function IntlProvider({
  locale,
  children,
}: {
  locale: LocaleEnum
  children: ReactNode
}) {
  return (
    <UseIntlProvider
      locale={locale}
      messages={messages[locale]}
      onError={(error) => {
        if (error.code === IntlErrorCode.MISSING_MESSAGE) {
          console.error(error)
        }
      }}
      getMessageFallback={({ namespace, key, error }) => {
        const path = [namespace, key].filter((part) => part != null).join('.')
        return error.code === IntlErrorCode.MISSING_MESSAGE
          ? `${path} is not yet translated`
          : `Dear developer, please fix this message: ${path}`
      }}
    >
      {children}
    </UseIntlProvider>
  )
}
