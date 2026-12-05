import { useEffect, useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import clsx from 'clsx'
import { useTranslations } from 'use-intl'
import type {
  ALL_POSTS_QUERYResult,
  CATEGORIES_QUERYResult,
} from '@nfsc/content'
import { LocaleEnum } from '@nfsc/content'
import bannerEnImage from '@/images/banner-en.webp'
import bannerZhImage from '@/images/banner-zh.webp'
import { displayMonthDay, siteDate, stripLeadingDate } from '@/lib/date'
import { repeatsTitle } from '@/lib/redundant'
import { Card } from './Card'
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
  const contentLang = language && language !== locale ? language : undefined
  // Many excerpts just repeat the title; show them only when they add something.
  const showDescription = !repeatsTitle(title, description)
  // The year heading and the date above the title already say when.
  const shownTitle = stripLeadingDate(title, date)

  return (
    <Card
      as="article"
      id={slug}
      lang={contentLang}
      className={clsx(
        '-mx-3 scroll-mt-44 rounded-xl px-3 py-3 transition-colors duration-700',
        highlighted && 'bg-amber-100/70 ring-1 ring-amber-300',
      )}
    >
      <Card.Title
        as="h3"
        link={{ to: '/$locale/post/$slug', params: { slug } }}
      >
        {shownTitle}
      </Card.Title>
      <Card.Eyebrow
        as="time"
        dateTime={date ?? undefined}
        lang={contentLang && locale}
      >
        {displayMonthDay(locale, date)}
      </Card.Eyebrow>
      {showDescription && <Card.Description>{description}</Card.Description>}
    </Card>
  )
}

export default function Timeline({
  posts,
  locale,
  order,
  categories,
  category,
}: {
  posts: ALL_POSTS_QUERYResult
  locale: LocaleEnum
  order: 'asc' | 'desc'
  categories: CATEGORIES_QUERYResult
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

  const postsGroupByYear: { year: number; posts: typeof posts }[] = []

  ;[...posts]
    .sort((p1, p2) =>
      order === 'asc'
        ? siteDate(p1.publishedAt).diff(p2.publishedAt)
        : -siteDate(p1.publishedAt).diff(p2.publishedAt),
    )
    .forEach((post) => {
      const year = siteDate(post.publishedAt).year()

      const lastItem = postsGroupByYear[postsGroupByYear.length - 1]
      if (lastItem && year === lastItem.year) {
        lastItem.posts.push(post)
      } else {
        postsGroupByYear.push({ year, posts: [post] })
      }
    })

  return (
    <div className="bg-white [--filter-h:57px]">
      {/* The banner art carries the title; on phones crop it to a short strip. */}
      <h1 className="sr-only">{title}</h1>
      <div className="overflow-hidden bg-zinc-900 lg:m-4 lg:rounded-2xl">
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
      </div>
      <Container className="mt-2 sm:mt-6">
        <CategoryBar categories={categories} active={category} order={order} />
        {postsGroupByYear.length === 0 ? (
          <p className="py-16 text-center text-sm text-zinc-500">{empty}</p>
        ) : (
          <div className="relative mt-4 max-w-3xl">
            {/* The rail: one line behind every year and event dot. */}
            <span
              aria-hidden="true"
              className="absolute top-3 bottom-0 left-[6px] w-0.5 bg-zinc-300"
            />
            {postsGroupByYear.map((item) => (
              <section
                key={item.year}
                aria-labelledby={`year-${item.year}`}
                className="relative pb-4"
              >
                <h2
                  id={`year-${item.year}`}
                  className="sticky top-[var(--year-top)] z-30 -ml-1 flex items-center gap-4 bg-white/95 pt-4 pb-1 pl-1 text-xl font-bold tracking-tight text-zinc-900 backdrop-blur transition-[top] duration-200 [--year-top:calc(3.5rem+var(--filter-h))] in-data-[header=hidden]:[--year-top:var(--filter-h)]"
                >
                  <span
                    aria-hidden="true"
                    className="relative size-3.5 flex-none rounded-full bg-zinc-900 ring-4 ring-white"
                  />
                  {item.year}
                </h2>
                <ol className="pl-7">
                  {item.posts.map((post) => (
                    <li key={post.slug} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute top-[1.15rem] -left-[25px] size-2 rounded-full bg-zinc-400 ring-4 ring-white"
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
