import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import clsx from 'clsx'
import { useTranslations } from 'use-intl'
import type {
  ALL_POSTS_QUERY_RESULT,
  CATEGORIES_QUERY_RESULT,
} from '@nfsc/content'
import { fallbackLocale, type LocaleEnum } from '@nfsc/content'
import { eventDate, precisionOf, siteDate, stripLeadingDate } from '@/lib/date'
import { repeatsTitle } from '@/lib/redundant'
import {
  fallbackLanguage,
  langTag,
  languageName,
  mostlyFallback,
} from '@/lib/locale'
import Container from './container'
import { CategoryBar } from './category-bar'
import { EventWhen } from './event-when'

function Appearance({
  title,
  description,
  date,
  timeZone,
  city,
  precision,
  locale,
  slug,
  highlighted,
  language,
  tags,
}: {
  title: string
  description: string
  date: string | null
  timeZone: string | null
  city: string | null
  precision: string | null
  locale: LocaleEnum
  slug: string
  highlighted: boolean
  /** The post's own language, when it differs from the page (a fallback). */
  language?: string | null
  /** Category titles shown beside the date. */
  tags: string[]
}) {
  const contentLang = fallbackLanguage(language, locale)
  // Many excerpts just repeat the title; show them only when they add something.
  const showDescription = !repeatsTitle(title, description)
  // The year heading and the date above the title already say when.
  // Only when the card shows that day: for a year- or month-precise event the
  // title's date is information, not repetition.
  const p = precisionOf(precision)
  const shownTitle =
    p === 'date' || p === 'time'
      ? stripLeadingDate(title, date, timeZone)
      : title

  return (
    <article
      id={slug}
      lang={langTag(contentLang)}
      className={clsx(
        'group reveal relative -mx-3 flex scroll-mt-44 flex-col items-start rounded-xl border px-3 py-3 transition duration-300 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-tone-400',
        highlighted
          ? 'border-tone-300 bg-linear-to-r from-tone-100 to-white shadow-card-soft'
          : 'border-transparent hover:border-tone-200/80 hover:bg-linear-to-r hover:from-tone-50 hover:to-white hover:shadow-card-soft',
      )}
    >
      <h3 className="w-full text-[0.9375rem]/7 font-medium text-zinc-900 transition-colors group-hover:text-tone-950">
        <Link
          from="/$locale"
          to="/$locale/post/$slug"
          params={{ slug }}
          className="outline-none"
        >
          {/* Makes the whole card clickable. */}
          <span className="absolute inset-0 z-20 rounded-xl" />
          <span className="relative z-10 flex items-start justify-between gap-3">
            <span>{shownTitle}</span>
            <ChevronRightIcon className="mt-1.5 size-4 flex-none stroke-zinc-300 transition group-hover:translate-x-0.5 group-hover:stroke-tone-900" />
          </span>
        </Link>
      </h3>
      <div className="relative z-10 order-first mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
        <EventWhen
          locale={locale}
          date={date}
          timeZone={timeZone}
          city={city}
          precision={precision}
          lang={contentLang && langTag(locale)}
        />
        {tags.map((tag) => (
          <span
            key={tag}
            lang={langTag(locale)}
            className="rounded-full bg-tone-50 px-2 py-0.5 text-[0.6875rem] font-medium text-tone-700 ring-1 ring-tone-100 ring-inset"
          >
            {tag}
          </span>
        ))}
      </div>
      {showDescription && (
        <p className="relative z-10 mt-1 line-clamp-3 text-sm/6 text-zinc-600">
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

/**
 * Desktop year index beside the timeline: jump to a year, and see which year
 * is on screen. Scrolls with buttons, not #hashes, since the hash already
 * means "highlight this event".
 */
function YearNav({ years }: { years: number[] }) {
  const t = useTranslations('timeline')
  const [active, setActive] = useState<number>()

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      // The year whose section starts above 40% of the viewport, last wins.
      const line = window.innerHeight * 0.4
      let current = years[0]
      for (const year of years) {
        const el = document.getElementById(`y-${year}`)
        if (el && el.getBoundingClientRect().top <= line) current = year
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [years])

  if (years.length < 2) return null
  return (
    <nav
      aria-label={t('jumpToYear')}
      className="absolute inset-y-0 right-0 hidden w-28 lg:block"
    >
      <ol className="sticky top-[calc(var(--year-top)+0.5rem)] flex flex-col gap-0.5 border-l border-tone-100 transition-[top] duration-200 [--year-top:calc(3.5rem+var(--filter-h))] in-data-[header=hidden]:[--year-top:var(--filter-h)]">
        {years.map((year) => {
          const isActive = year === active
          return (
            <li key={year}>
              <button
                type="button"
                aria-current={isActive ? 'true' : undefined}
                onClick={() =>
                  document
                    .getElementById(`y-${year}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className={clsx(
                  '-ml-px flex h-8 w-full items-center border-l-2 pl-4 text-left text-sm tabular-nums transition',
                  isActive
                    ? 'border-tone-900 font-semibold text-tone-950'
                    : 'border-transparent text-zinc-400 hover:border-tone-300 hover:text-zinc-700',
                )}
              >
                {year}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Typographic hero: title, one line of context, and what the record holds. */
function Hero({
  entries,
  topics,
}: {
  entries: number
  topics: number
}) {
  const t = useTranslations('homePage')
  const stats = [
    { label: t('statEntries'), value: entries },
    { label: t('statTopics'), value: topics },
  ].filter((s) => s.value)

  return (
    <div className="relative isolate overflow-hidden border-b border-zinc-100">
      <div aria-hidden="true" className="bg-hero absolute inset-0 -z-10" />
      <div className="mx-auto max-w-3xl px-4 pt-14 pb-12 text-center sm:px-8 sm:pt-20 sm:pb-16">
        <p className="inline-flex items-center rounded-full border border-tone-200 bg-white/70 px-3 py-1 text-xs font-medium text-tone-700 backdrop-blur">
          {t('eyebrow')}
        </p>
        <h1 className="text-ink mt-5 pb-1 font-serif text-4xl font-bold tracking-tight sm:text-6xl">
          {t('title')}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-zinc-600 sm:text-lg">
          {t('intro')}
        </p>
        {stats.length > 0 && (
          <dl className="mt-8 flex justify-center gap-8 sm:gap-14">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col items-center">
                <dt className="order-last mt-1 text-xs text-zinc-500">
                  {s.label}
                </dt>
                <dd className="text-2xl font-semibold tracking-tight text-tone-950 tabular-nums sm:text-3xl">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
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
  const empty = t('category.noPostsDescription')
  // One quiet line when most events are shown in another language (e.g. /es).
  const fallbackNote = mostlyFallback(posts, locale)
    ? t('timeline.fallbackNotice', {
        language: languageName(fallbackLocale(locale), locale),
      })
    : undefined

  const categoryTitles = useMemo(
    () =>
      new Map(
        categories.flatMap((c) => (c.slug && c.title ? [[c.slug, c.title]] : [])),
      ),
    [categories],
  )

  const postsGroupByYear = useMemo(() => {
    const groups: { year: number; posts: typeof posts }[] = []
    const sign = order === 'asc' ? 1 : -1
    for (const post of [...posts].sort(
      (p1, p2) => sign * siteDate(p1.publishedAt).diff(p2.publishedAt),
    )) {
      // The year the event happened in its own time zone.
      const year = eventDate(post.publishedAt, post.timeZone).year()
      const last = groups[groups.length - 1]
      if (last?.year === year) last.posts.push(post)
      else groups.push({ year, posts: [post] })
    }
    return groups
  }, [posts, order])

  const years = postsGroupByYear.map((g) => g.year)

  return (
    <div className="bg-white [--filter-h:57px]">
      <Hero
        entries={posts.length}
        // Under a filter the topic count would contradict the filtered list.
        topics={category ? 0 : categories.length}
      />
      <Container className="mt-2 sm:mt-4">
        <CategoryBar categories={categories} active={category} order={order} />
        {fallbackNote && (
          <p className="mt-3 max-w-3xl text-sm text-zinc-500">{fallbackNote}</p>
        )}
        {postsGroupByYear.length === 0 ? (
          <p className="py-16 text-center text-sm text-zinc-500">{empty}</p>
        ) : (
          <div className="relative mt-4">
            <YearNav years={years} />
            <div className="relative max-w-3xl">
            {/* The rail: one line behind every year and event dot. */}
            <span
              aria-hidden="true"
              className="absolute top-3 bottom-0 left-[6px] w-0.5 bg-linear-to-b from-tone-700 via-tone-200 to-tone-100"
            />
            {postsGroupByYear.map((item) => (
              <section
                key={item.year}
                id={`y-${item.year}`}
                aria-labelledby={`year-${item.year}`}
                // Clears the header and the filter bar when jumped to.
                className="relative scroll-mt-28 pb-6"
              >
                <h2
                  id={`year-${item.year}`}
                  className="sticky top-[var(--year-top)] z-30 -ml-1 flex items-baseline gap-4 bg-white/90 pt-4 pb-2 pl-1 backdrop-blur transition-[top] duration-200 [--year-top:calc(3.5rem+var(--filter-h))] in-data-[header=hidden]:[--year-top:var(--filter-h)]"
                >
                  <span
                    aria-hidden="true"
                    className="relative top-px size-3.5 flex-none self-center rounded-full bg-linear-to-br from-tone-600 to-tone-950 shadow-card ring-4 ring-white"
                  />
                  <span className="text-ink font-serif text-2xl font-bold tracking-tight">
                    {item.year}
                  </span>
                  <span className="text-xs font-medium text-zinc-400">
                    {t('timeline.yearCount', { count: item.posts.length })}
                  </span>
                </h2>
                <ol className="space-y-1 pl-7">
                  {item.posts.map((post) => (
                    <li key={post.slug} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute top-[1.35rem] -left-[25px] size-2 rounded-full bg-tone-300 ring-4 ring-white"
                      />
                      <Appearance
                        slug={post.slug ?? ''}
                        title={post.title ?? ''}
                        description={post.excerpt ?? ''}
                        date={post.publishedAt}
                        timeZone={post.timeZone}
                        city={post.city}
                        precision={post.happenedAtPrecision}
                        locale={locale}
                        highlighted={!!post.slug && post.slug === highlight}
                        language={post.language}
                        tags={
                          // Under a category filter every post shares that
                          // tag, so it would only repeat the active chip.
                          (post.categories ?? [])
                            .filter((slug) => slug && slug !== category)
                            .map((slug) => categoryTitles.get(slug!))
                            .filter((title): title is string => !!title)
                            .slice(0, 2)
                        }
                      />
                    </li>
                  ))}
                </ol>
              </section>
            ))}
            </div>
          </div>
        )}
      </Container>
    </div>
  )
}
