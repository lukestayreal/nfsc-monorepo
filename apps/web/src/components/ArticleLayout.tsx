import { useCanGoBack, useRouter } from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import type { LocaleEnum } from '@nfsc/content'
import Container from '@/components/container'
import { Prose } from '@/components/Prose'
import { LocaleLink } from '@/i18n/LocaleLink'
import { displayDate } from '@/lib/date'

function ArrowLeftIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
      <path
        d="M7.25 11.25 3.75 8m0 0 3.5-3.25M3.75 8h8.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ArticleLayout({
  children,
  post,
  locale,
}: {
  children: React.ReactNode
  post: {
    language?: string | null
    publishedAt: string | null
    title: string | null
  }
  locale: LocaleEnum
}) {
  const t = useTranslations('post')
  const router = useRouter()
  const canGoBack = useCanGoBack()

  const backClass =
    'group mb-6 inline-flex h-11 items-center whitespace-nowrap gap-1.5 rounded-full bg-white pr-4 pl-3 text-sm font-medium text-zinc-600 shadow-sm ring-1 ring-zinc-900/10 transition hover:text-zinc-900 xl:absolute xl:top-0 xl:right-full xl:mr-8 xl:mb-0'
  const backIcon = (
    <ArrowLeftIcon className="h-4 w-4 stroke-current transition group-hover:-translate-x-0.5" />
  )

  return (
    <Container className="mt-6 sm:mt-12 lg:mt-20">
      <div className="xl:relative">
        <div className="relative mx-auto max-w-2xl">
          {/* Visitors from a shared link have no history: send them to the timeline. */}
          {canGoBack ? (
            <button
              type="button"
              onClick={() => router.history.back()}
              className={backClass}
            >
              {backIcon}
              {t('back')}
            </button>
          ) : (
            <LocaleLink to="/$locale" className={backClass}>
              {backIcon}
              {t('backToTimeline')}
            </LocaleLink>
          )}
          {/* A fallback post (e.g. Simplified on /zh-hant) keeps its own lang. */}
          <article
            lang={
              post.language && post.language !== locale
                ? post.language
                : undefined
            }
          >
            <header className="flex flex-col">
              <h1 className="mt-3 text-[1.625rem]/[1.4] font-bold tracking-tight text-zinc-900 sm:text-4xl/tight lg:text-5xl/tight">
                {post?.title}
              </h1>
              <time
                dateTime={post?.publishedAt ? post?.publishedAt : ''}
                className="order-first flex items-center text-sm text-zinc-500 sm:text-base"
              >
                <span className="h-4 w-0.5 rounded-full bg-zinc-300" />
                <span className="ml-3">
                  {displayDate(locale, post?.publishedAt)}
                </span>
              </time>
            </header>
            <Prose className="mt-6" data-mdx-content>
              {children}
            </Prose>
          </article>
        </div>
      </div>
    </Container>
  )
}
