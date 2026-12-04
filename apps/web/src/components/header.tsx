import { useEffect, useState } from 'react'
import { Dialog, DialogPanel } from '@headlessui/react'
import { Link, useLocation, type LinkProps } from '@tanstack/react-router'
import { Languages } from 'lucide-react'
import { Bars3Icon } from '@heroicons/react/24/outline'
import { useTranslations } from 'use-intl'
import { LocaleLink } from '@/i18n/LocaleLink'
import { useLocale } from '@/i18n/useLocale'

function LocaleToggle() {
  const locale = useLocale()
  const other = locale === 'en' ? 'zh' : 'en'

  // Stay on the current route, only swap the locale param (path and search kept).
  return (
    <Link
      {...({
        to: '.',
        params: (prev: Record<string, string>) => ({ ...prev, locale: other }),
        search: (prev: unknown) => prev,
      } as LinkProps)}
      className="inline-flex items-center p-3"
      aria-label={other}
    >
      <Languages size={16} />
    </Link>
  )
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const t = useTranslations('header')
  const pathname = useLocation({ select: (l) => l.pathname })

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  // '/$locale/about-miles' is added by a later task; cast until the route exists.
  const navigation: { name: string; to: LinkProps['to'] }[] = [
    { name: t('home'), to: '/$locale' },
    { name: t('aboutMilesGuo'), to: '/$locale/about-miles' as LinkProps['to'] },
  ]

  return (
    <header className="sticky inset-x-0 top-0 z-50">
      <div className="justify-center bg-white">
        <nav
          aria-label="Global"
          className="mx-auto flex max-w-7xl items-center justify-between p-2 lg:px-8"
        >
          <div className="flex lg:flex-1"></div>
          <div className="flex lg:hidden">
            <LocaleToggle />

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-700"
            >
              <span className="sr-only">Open main menu</span>
              <Bars3Icon aria-hidden="true" className="size-6" />
            </button>
          </div>
          <div className="hidden lg:flex lg:gap-x-12">
            {navigation.map((item) => (
              <LocaleLink
                key={item.name}
                to={item.to}
                className="text-sm/6 font-semibold text-gray-900"
              >
                {item.name}
              </LocaleLink>
            ))}
          </div>
          <div className="hidden lg:flex lg:flex-1 lg:justify-end">
            <LocaleToggle />
          </div>
        </nav>
        <Dialog
          open={mobileMenuOpen}
          onClose={setMobileMenuOpen}
          className="lg:hidden"
        >
          <div className="fixed inset-0 z-50" />
          <DialogPanel className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
            <div className="mt-6 flow-root">
              <div className="-my-6 divide-y divide-gray-500/10">
                <div className="my-2 py-2">
                  {navigation.map((item) => (
                    <LocaleLink
                      key={item.name}
                      to={item.to}
                      className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-gray-900 hover:bg-gray-50"
                    >
                      {item.name}
                    </LocaleLink>
                  ))}
                </div>
                <div className="py-2">
                  <span
                    className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-gray-900 hover:bg-gray-50"
                    onClick={() => {
                      setMobileMenuOpen(false)
                    }}
                  >
                    Close
                  </span>
                </div>
              </div>
            </div>
          </DialogPanel>
        </Dialog>
      </div>
    </header>
  )
}
