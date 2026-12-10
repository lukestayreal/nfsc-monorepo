import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { ArrowDownNarrowWide, ArrowDownWideNarrow } from 'lucide-react'
import { useTranslations } from 'use-intl'
import type { CATEGORIES_QUERY_RESULT } from '@nfsc/content'

// 44px tap area around a 36px pill.
const chipLink = 'group inline-flex h-11 flex-none items-center'
const chip =
  'inline-flex h-9 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition'
const chipIdle =
  'bg-flag-50 text-flag-900/80 group-hover:bg-flag-100 group-hover:text-flag-900'
const chipActive = 'bg-sheen text-white shadow-flag'

/**
 * Timeline filters: "All" + one chip per category (scrolls sideways on
 * phones), and an order toggle. Sticky below the header; slides up to the
 * top when the header auto-hides.
 */
export function CategoryBar({
  categories,
  active,
  order,
}: {
  categories: CATEGORIES_QUERY_RESULT
  active: string | undefined
  order: 'asc' | 'desc'
}) {
  const t = useTranslations('timeline')
  const nextOrder = order === 'asc' ? 'desc' : 'asc'
  const orderLabel = order === 'asc' ? t('oldestFirst') : t('newestFirst')
  const OrderIcon = order === 'asc' ? ArrowDownNarrowWide : ArrowDownWideNarrow
  const navRef = useRef<HTMLElement>(null)
  // Which sides of the chip row have more chips off-screen. Defaults match
  // the common case (scrolled to the start, overflowing to the right) so the
  // server render already shows the right-hand fade.
  const [more, setMore] = useState({ start: false, end: true })

  // Fade out only the edge(s) that have more chips behind them, so the fade
  // reads as "scroll this way" and disappears once there's nothing left.
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const update = () => {
      const max = nav.scrollWidth - nav.clientWidth
      // 1px of slack for sub-pixel widths.
      const start = nav.scrollLeft > 1
      const end = nav.scrollLeft < max - 1
      setMore((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end },
      )
    }
    update()
    nav.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(nav)
    return () => {
      nav.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [])

  // Bring the selected chip into view (e.g. opened from a shared link to a
  // category that sits off-screen). Scrolls the bar only, never the page.
  useEffect(() => {
    const nav = navRef.current
    const chip = nav?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!nav || !chip) return
    const left = chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2
    nav.scrollTo({ left: Math.max(0, left) })
  }, [active])

  return (
    <div className="sticky top-14 z-40 -mx-4 border-b border-zinc-100 bg-white/90 backdrop-blur transition-[top] duration-200 in-data-[header=hidden]:top-0 supports-[backdrop-filter]:bg-white/75 sm:mx-0">
      <div className="flex items-center">
        <nav
          ref={navRef}
          aria-label={t('filter')}
          data-more-start={more.start || undefined}
          data-more-end={more.end || undefined}
          // Edges with more chips behind them fade out, hinting the row
          // scrolls sideways.
          className="relative flex min-w-0 flex-1 [scrollbar-width:none] items-center gap-2 overflow-x-auto [mask-image:linear-gradient(to_right,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)] py-1 pr-4 pl-4 [--fade-end:0px] [--fade-start:0px] data-more-end:[--fade-end:3rem] data-more-start:[--fade-start:3rem] sm:pl-0 [&::-webkit-scrollbar]:hidden"
        >
          <Link
            from="/$locale/"
            to="."
            // `order` is kept by the route's retainSearchParams middleware.
            search={{ category: undefined }}
            // Without this the router also marks "All" current when a
            // category is selected (its search is a subset of the URL's).
            activeOptions={{ explicitUndefined: true }}
            aria-current={active ? undefined : 'page'}
            className={chipLink}
          >
            <span className={`${chip} ${active ? chipIdle : chipActive}`}>
              {t('all')}
            </span>
          </Link>
          {categories.map((category) => {
            if (!category.slug) return null
            const slug = category.slug
            const isActive = slug === active
            return (
              <Link
                from="/$locale/"
                key={slug}
                to="."
                search={{ category: slug }}
                aria-current={isActive ? 'page' : undefined}
                className={chipLink}
              >
                <span className={`${chip} ${isActive ? chipActive : chipIdle}`}>
                  {category.title}
                </span>
              </Link>
            )
          })}
        </nav>
        <Link
          from="/$locale/"
          to="."
          search={(prev) => ({ ...prev, order: nextOrder })}
          title={orderLabel}
          aria-label={orderLabel}
          // Icon-only (44×44) on phones so it never squeezes the chips or
          // gets cut short; the full label joins it from `sm` up.
          className="hover:text-flag-900 mr-2 inline-flex h-11 min-w-11 flex-none items-center justify-center gap-1.5 border-l border-zinc-100 px-2 text-xs font-medium whitespace-nowrap text-zinc-600 sm:mr-0 sm:pl-3"
        >
          <OrderIcon className="size-5 sm:size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{orderLabel}</span>
        </Link>
      </div>
    </div>
  )
}
