import { useEffect, useRef } from 'react'
import { ArrowDownUp } from 'lucide-react'
import { useTranslations } from 'use-intl'
import type { CATEGORIES_QUERYResult } from '@nfsc/content'
import { LocaleLink } from '@/i18n/LocaleLink'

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
  categories: CATEGORIES_QUERYResult
  active: string | undefined
  order: 'asc' | 'desc'
}) {
  const t = useTranslations('timeline')
  const nextOrder = order === 'asc' ? 'desc' : 'asc'
  const orderLabel = order === 'asc' ? t('oldestFirst') : t('newestFirst')
  const navRef = useRef<HTMLElement>(null)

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
          // The right edge fades out to show the chips scroll sideways.
          className="relative flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1 pr-8 pl-4 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] [scrollbar-width:none] sm:pl-0 [&::-webkit-scrollbar]:hidden"
        >
          <LocaleLink
            to="/$locale"
            search={(prev: { order?: 'asc' | 'desc' }) => ({
              order: prev.order,
              category: undefined,
            })}
            // Without this the router also marks "All" current when a
            // category is selected (its search is a subset of the URL's).
            activeOptions={{ explicitUndefined: true }}
            aria-current={active ? undefined : 'page'}
            className={chipLink}
          >
            <span className={`${chip} ${active ? chipIdle : chipActive}`}>
              {t('all')}
            </span>
          </LocaleLink>
          {categories.map((category) => {
            if (!category.slug) return null
            const slug = category.slug
            const isActive = slug === active
            return (
              <LocaleLink
                key={slug}
                to="/$locale"
                search={(prev: { order?: 'asc' | 'desc' }) => ({
                  order: prev.order,
                  category: slug,
                })}
                aria-current={isActive ? 'page' : undefined}
                className={chipLink}
              >
                <span className={`${chip} ${isActive ? chipActive : chipIdle}`}>
                  {category.title}
                </span>
              </LocaleLink>
            )
          })}
        </nav>
        <LocaleLink
          to="/$locale"
          search={(prev: { category?: string }) => ({
            category: prev.category,
            order: nextOrder,
          })}
          title={orderLabel}
          aria-label={orderLabel}
          className="mr-2 inline-flex h-11 flex-none items-center gap-1 rounded-full border-l border-zinc-100 pr-2 pl-2 text-xs font-medium text-zinc-600 hover:text-flag-900 sm:mr-0"
        >
          <ArrowDownUp className="size-4" aria-hidden="true" />
          <span className="sm:hidden">
            {order === 'asc' ? t('oldestShort') : t('newestShort')}
          </span>
          <span className="hidden sm:inline">{orderLabel}</span>
        </LocaleLink>
      </div>
    </div>
  )
}
