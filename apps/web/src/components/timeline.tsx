import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import clsx from 'clsx'
import { useTranslations } from 'use-intl'
import type {
  ALL_POSTS_QUERY_RESULT,
  CATEGORIES_QUERY_RESULT,
} from '@nfsc/content'
import { LocaleEnum, fallbackLocale } from '@nfsc/content'
import bannerEnImage from '@/images/banner-en.webp'
import bannerZhImage from '@/images/banner-zh.webp'
import { displayMonthDay, siteDate, stripLeadingDate } from '@/lib/date'
import { repeatsTitle } from '@/lib/redundant'
import {
  fallbackLanguage,
  langTag,
  languageName,
  mostlyFallback,
} from '@/lib/locale'
import Container from './container'
import { CategoryBar } from './category-bar'

function Appearance({
  title,
  description,
  date,
  locale,
  slug,
  highlighted,
  language,
}: {
  title: string
  description: string
  date: string | null
  locale: LocaleEnum
  slug: string
  highlighted: boolean
  /** The post's own language, when it differs from the page (a fallback). */
  language?: string | null
}) {
  const contentLang = fallbackLanguage(language, locale)
  // Many excerpts just repeat the title; show them only when they add something.
  const showDescription = !repeatsTitle(title, description)
  // The year heading and the date above the title already say when.
  const shownTitle = stripLeadingDate(title, date)

  return (
    <article
      id={slug}
      lang={langTag(contentLang)}
      className={clsx(
        'group relative -mx-3 flex scroll-mt-44 flex-col items-start rounded-xl px-3 py-3 transition-colors duration-700',
        highlighted && 'bg-linear-to-r from-star/25 to-star/5 ring-1 ring-star-deep/60',
      )}
    >
      <h3 className="w-full text-base/7 font-semibold tracking-tight text-zinc-900 transition-colors group-hover:text-flag-900">
        {/* Hover wash; the link's overlay span makes the whole card clickable. */}
        <div className="absolute -inset-x-4 -inset-y-3 z-0 scale-95 bg-linear-to-r from-flag-50 to-flag-50/0 opacity-0 transition group-hover:scale-100 group-hover:opacity-100 sm:-inset-x-6 sm:rounded-2xl" />
        <Link from="/$locale" to="/$locale/post/$slug" params={{ slug }}>
          <span className="absolute -inset-x-4 -inset-y-3 z-20 sm:-inset-x-6 sm:rounded-2xl" />
          <span className="relative z-10 flex items-start justify-between gap-3">
            <span>{shownTitle}</span>
            <ChevronRightIcon className="mt-1 size-4 flex-none stroke-zinc-400 transition group-hover:translate-x-0.5 group-hover:stroke-flag-900" />
          </span>
        </Link>
      </h3>
      <time
        dateTime={date ?? undefined}
        lang={contentLang && langTag(locale)}
        className="relative z-10 order-first mb-1 flex items-center text-sm text-zinc-500"
      >
        {displayMonthDay(locale, date)}
      </time>
      {showDescription && (
        <p className="relative z-10 mt-1.5 line-clamp-3 text-sm/6 text-zinc-600">
          {description}
        </p>
      )}
    </article>
  )
}

function ChevronRightIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
      <path
        d="M6.75 5.75 9.25 8l-2.5 2.25"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Timeline({
  posts,
  locale,
  order,
  categories,
  category,
}: {
  posts: ALL_POSTS_QUERY_RESULT
  locale: LocaleEnum
  order: 'asc' | 'desc'
  categories: CATEGORIES_QUERY_RESULT
  category: string | undefined
}) {
  const t = useTranslations()
  // Highlight the event linked from an article ("view in timeline"). Set after
  // hydration: the server never sees the URL hash.
  const hash = useLocation({ select: (l) => l.hash })
  const [highlight, setHighlight] = useState<string>()
  useEffect(() => setHighlight(hash || undefined), [hash])
  const title = t('homePage.title')
  const empty = t('category.noPostsDescription')
  // One quiet line when most events are shown in another language (e.g. /es).
  const fallbackNote = mostlyFallback(posts, locale)
    ? t('timeline.fallbackNotice', {
        language: languageName(fallbackLocale(locale), locale),
      })
    : undefined

  const postsGroupByYear = useMemo(() => {
    const groups: { year: number; posts: typeof posts }[] = []
    const sign = order === 'asc' ? 1 : -1
    for (const post of [...posts].sort(
      (p1, p2) => sign * siteDate(p1.publishedAt).diff(p2.publishedAt),
    )) {
      const year = siteDate(post.publishedAt).year()
      const last = groups[groups.length - 1]
      if (last?.year === year) last.posts.push(post)
      else groups.push({ year, posts: [post] })
    }
    return groups
  }, [posts, order])

  return (
    <div className="bg-white [--filter-h:57px]">
      {/* The banner art carries the title; on phones crop it to a short strip. */}
      <h1 className="sr-only">{title}</h1>
      <div className="relative overflow-hidden bg-night lg:m-4 lg:rounded-2xl lg:shadow-flag">
        <img
          src={
            locale === LocaleEnum.zh || locale === LocaleEnum.zhHant
              ? bannerZhImage
              : bannerEnImage
          }
          alt=""
          width={1952}
          height={998}
          fetchPriority="high"
          className="h-36 w-full object-cover sm:h-auto"
        />
        {/* Pull the banner's purple toward the flag's night blue. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-flag-950/70 via-flag-900/25 to-flag-700/10 mix-blend-multiply"
        />
      </div>
      <Container className="mt-2 sm:mt-6">
        <CategoryBar categories={categories} active={category} order={order} />
        {fallbackNote && (
          <p className="mt-3 max-w-3xl text-sm text-zinc-500">{fallbackNote}</p>
        )}
        {postsGroupByYear.length === 0 ? (
          <p className="py-16 text-center text-sm text-zinc-500">{empty}</p>
        ) : (
          <div className="relative mt-4 max-w-3xl">
            {/* The rail: one line behind every year and event dot. */}
            <span
              aria-hidden="true"
              className="absolute top-3 bottom-0 left-[6px] w-0.5 bg-linear-to-b from-flag-700 via-flag-200 to-flag-100"
            />
            {postsGroupByYear.map((item) => (
              <section
                key={item.year}
                aria-labelledby={`year-${item.year}`}
                className="relative pb-4"
              >
                <h2
                  id={`year-${item.year}`}
                  className="sticky top-[var(--year-top)] z-30 -ml-1 flex items-center gap-4 bg-white/95 pt-4 pb-1 pl-1 text-xl font-bold tracking-tight backdrop-blur transition-[top] duration-200 [--year-top:calc(3.5rem+var(--filter-h))] in-data-[header=hidden]:[--year-top:var(--filter-h)]"
                >
                  <span
                    aria-hidden="true"
                    className="relative size-3.5 flex-none rounded-full bg-linear-to-br from-flag-600 to-flag-950 shadow-flag ring-4 ring-white"
                  />
                  <span className="text-ink">{item.year}</span>
                </h2>
                <ol className="pl-7">
                  {item.posts.map((post) => (
                    <li key={post.slug} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute top-[1.15rem] -left-[25px] size-2 rounded-full bg-flag-300 ring-4 ring-white"
                      />
                      <Appearance
                        slug={post.slug ?? ''}
                        title={post.title ?? ''}
                        description={post.excerpt ?? ''}
                        date={post.publishedAt}
                        locale={locale}
                        highlighted={!!post.slug && post.slug === highlight}
                        language={post.language}
                      />
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        )}
      </Container>
    </div>
  )
}
