import { useEffect, useId, useRef, useState } from 'react'
import { Link, type LinkProps } from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import { LocaleEnum, locales } from '@nfsc/content'
import { useLocale } from '@/i18n/useLocale'
import { langTag, localeCookie } from '@/lib/locale'
import { BrandMark } from './brand-mark'
import { exactPage } from '@/lib/link'

const LANGUAGES: Record<LocaleEnum, { short: string; name: string }> = {
  [LocaleEnum.en]: { short: 'EN', name: 'English' },
  [LocaleEnum.zh]: { short: '简', name: '简体中文' },
  [LocaleEnum.zhHant]: { short: '繁', name: '繁體中文' },
  [LocaleEnum.ja]: { short: '日', name: '日本語' },
  [LocaleEnum.ko]: { short: '한', name: '한국어' },
  [LocaleEnum.es]: { short: 'ES', name: 'Español' },
}

function LocaleMenu() {
  const t = useTranslations('header')
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={t('switchLanguage')}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-3 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200 transition hover:bg-flag-50 hover:text-flag-900 hover:ring-flag-200"
      >
        {LANGUAGES[locale].short}
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className={`size-3 transition ${open ? 'rotate-180' : ''}`}
        >
          <path
            d="M4 6l4 4 4-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <ul
          id={menuId}
          className="absolute right-0 mt-2 w-40 overflow-hidden rounded-xl bg-white py-1 shadow-lg ring-1 ring-zinc-200"
        >
          {locales.map((l) => (
            <li key={l}>
              {/* Stay on the current route, only swap the locale param (path and search kept). */}
              <Link
                {...({
                  to: '.',
                  params: (prev: Record<string, string>) => ({
                    ...prev,
                    locale: l,
                  }),
                  search: (prev: unknown) => prev,
                } as LinkProps)}
                hrefLang={langTag(l)}
                lang={langTag(l)}
                aria-current={l === locale ? 'true' : undefined}
                onClick={() => {
                  // Remembered for `/`, which otherwise follows the browser language.
                  document.cookie = localeCookie(l)
                  setOpen(false)
                }}
                className="flex h-11 items-center px-4 text-sm text-zinc-700 transition hover:bg-flag-50 hover:text-flag-900 aria-[current=true]:font-semibold aria-[current=true]:text-flag-900"
              >
                {LANGUAGES[l].name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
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
  // Explicit link params: on a 404 under an unknown /{locale} the URL's
  // param is not a locale, the shell's is.
  const locale = useLocale()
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
          params={{ locale }}
          to="/$locale"
          activeOptions={exactPage}
          className="mr-auto -ml-2 inline-flex h-11 items-center gap-2 px-2 text-base font-bold tracking-tight text-flag-900"
        >
          <BrandMark />
          WiMG
        </Link>
        {navigation.map((item) => (
          <Link
            params={{ locale }}
            key={item.name}
            to={item.to}
            activeOptions={exactPage}
            className="inline-flex h-11 items-center whitespace-nowrap px-2 text-sm font-medium text-zinc-600 transition hover:text-flag-900 data-[status=active]:text-flag-900 data-[status=active]:underline data-[status=active]:decoration-star-deep data-[status=active]:decoration-[3px] data-[status=active]:underline-offset-8"
          >
            {item.name}
          </Link>
        ))}
        <div className="ml-1">
          <LocaleMenu />
        </div>
      </nav>
    </header>
  )
}
