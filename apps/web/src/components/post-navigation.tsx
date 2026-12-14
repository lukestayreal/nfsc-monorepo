import { Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, ListTree } from 'lucide-react'
import { useTranslations } from 'use-intl'
import type { LocaleEnum } from '@nfsc/content'
import { displayEventDate } from '@/lib/date'
import { exactPage } from '@/lib/link'

type BriefPost = {
  slug: string | null
  title: string | null
  publishedAt: string | null
  timeZone?: string | null
  happenedAtPrecision?: string | null
}

function NeighbourCard({
  post,
  direction,
  locale,
}: {
  post: BriefPost | null
  direction: 'previous' | 'next'
  locale: LocaleEnum
}) {
  const t = useTranslations('post')
  // Keep the grid cell so "next" stays on the right when there is no previous.
  if (!post?.slug) return <div aria-hidden="true" />

  const isNext = direction === 'next'
  return (
    <Link
      from="/$locale/post/$slug"
      to="/$locale/post/$slug"
      params={{ slug: post.slug }}
      rel={isNext ? 'next' : 'prev'}
      className={`group flex min-h-16 flex-col rounded-xl border border-tone-100 bg-white p-4 shadow-card-soft transition duration-300 hover:-translate-y-0.5 hover:border-tone-200 hover:shadow-card ${isNext ? 'items-end text-right' : ''}`}
    >
      <span className="flex items-center gap-1 text-xs font-medium text-zinc-500">
        {!isNext && <ChevronLeft className="size-3.5" aria-hidden="true" />}
        {t(direction)}
        {isNext && <ChevronRight className="size-3.5" aria-hidden="true" />}
      </span>
      <span className="mt-1 text-xs text-zinc-500">
        {displayEventDate(
          locale,
          post.publishedAt,
          post.timeZone,
          post.happenedAtPrecision,
          true,
        )}
      </span>
      <span className="mt-1 line-clamp-3 text-sm/6 font-medium text-zinc-900 group-hover:text-tone-950">
        {post.title}
      </span>
    </Link>
  )
}

export function PostNavigation({
  slug,
  previous,
  next,
  related,
  relatedCategory,
  locale,
}: {
  slug: string
  previous: BriefPost | null
  next: BriefPost | null
  related: (BriefPost | null)[]
  relatedCategory: string | null
  locale: LocaleEnum
}) {
  const t = useTranslations('post')
  const relatedPosts = related.filter((p): p is BriefPost => !!p?.slug)

  return (
    <nav
      aria-label={t('eventNavigation')}
      className="relative pt-8"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-tone-900/20 to-transparent"
      />
      {(previous || next) && (
        <div className="grid grid-cols-2 gap-3">
          <NeighbourCard post={previous} direction="previous" locale={locale} />
          <NeighbourCard post={next} direction="next" locale={locale} />
        </div>
      )}

      <Link
        from="/$locale/post/$slug"
        to="/$locale"
        hash={slug}
        activeOptions={exactPage}
        className="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl border border-tone-200 bg-white text-sm font-medium text-tone-900 shadow-card-soft transition hover:border-tone-300 hover:bg-tone-50"
      >
        <ListTree className="size-4" aria-hidden="true" />
        {t('viewInTimeline')}
      </Link>

      {relatedPosts.length > 0 && (
        <section className="mt-10">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-base font-semibold text-zinc-900">
              {t('moreInCategory')}
            </h2>
            {relatedCategory && (
              <Link
                from="/$locale/post/$slug"
                to="/$locale"
                search={{ category: relatedCategory }}
                className="inline-flex h-11 items-center text-sm font-medium text-tone-700 hover:text-tone-900"
              >
                {t('seeAll')}
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </div>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {relatedPosts.map((post) => (
              <li key={post.slug}>
                <Link
                  from="/$locale/post/$slug"
                  to="/$locale/post/$slug"
                  params={{ slug: post.slug ?? '' }}
                  className="group flex h-full flex-col rounded-xl border border-tone-100 bg-linear-to-b from-tone-50/60 to-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-tone-200 hover:shadow-card-soft"
                >
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {displayEventDate(
          locale,
          post.publishedAt,
          post.timeZone,
          post.happenedAtPrecision,
          true,
        )}
                  </span>
                  <span className="mt-1 line-clamp-3 flex-1 text-sm/6 font-medium text-zinc-900 group-hover:text-tone-950">
                    {post.title}
                  </span>
                  <ChevronRight
                    className="mt-2 size-4 self-end text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-tone-900"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </nav>
  )
}
