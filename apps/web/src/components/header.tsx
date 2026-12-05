import { useEffect } from 'react'
import { Link, type LinkProps } from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import { useLocale } from '@/i18n/useLocale'
import { BrandMark } from './brand-mark'
import { exactPage } from '@/lib/link'

function LocaleToggle() {
  const t = useTranslations('header')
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
      hrefLang={other}
      aria-label={t('switchLanguage')}
      className="inline-flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200 transition hover:bg-flag-50 hover:text-flag-900 hover:ring-flag-200"
    >
      {other === 'en' ? 'EN' : '中文'}
    </Link>
  )
}

/**
 * Hide the header while scrolling down, show it again on any scroll up, so a
 * page's own sticky bar (the timeline filters) can take the top of the screen.
 * State lives on <html data-header>, read by `in-data-[header=hidden]:`.
 */
function useAutoHideHeader() {
  useEffect(() => {
    const root = document.documentElement
    let lastY = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      if (Math.abs(y - lastY) < 8) return
      root.dataset.header = y > lastY && y > 120 ? 'hidden' : 'shown'
      lastY = y
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
      delete root.dataset.header
    }
  }, [])
}

export function Header() {
  const t = useTranslations('header')
  useAutoHideHeader()

  const navigation: {
    name: string
    to: '/$locale' | '/$locale/about-miles'
  }[] = [
    { name: t('home'), to: '/$locale' },
    { name: t('aboutMilesGuo'), to: '/$locale/about-miles' },
  ]

  return (
    <header className="sticky inset-x-0 top-0 z-50 transition-transform duration-200 in-data-[header=hidden]:-translate-y-full bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      {/* Hairline: the flag blue fading out at both ends. */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-flag-900/25 to-transparent"
      />
      <nav
        aria-label="Global"
        className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-8"
      >
        <Link
          from="/$locale"
          to="/$locale"
          activeOptions={exactPage}
          className="mr-auto -ml-2 inline-flex h-11 items-center gap-2 px-2 text-base font-bold tracking-tight text-flag-900"
        >
          <BrandMark />
          WiMG
        </Link>
        {navigation.map((item) => (
          <Link
            from="/$locale"
            key={item.name}
            to={item.to}
            activeOptions={exactPage}
            className="inline-flex h-11 items-center px-2 text-sm font-medium text-zinc-600 transition hover:text-flag-900 data-[status=active]:text-flag-900 data-[status=active]:underline data-[status=active]:decoration-star-deep data-[status=active]:decoration-[3px] data-[status=active]:underline-offset-8"
          >
            {item.name}
          </Link>
        ))}
        <div className="ml-1">
          <LocaleToggle />
        </div>
      </nav>
    </header>
  )
}
