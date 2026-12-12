import { Link, useCanGoBack, useRouter } from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import type { LocaleEnum } from '@nfsc/content'
import Container from '@/components/container'
import { EventWhen } from '@/components/event-when'
import { fallbackLanguage, langTag, languageName } from '@/lib/locale'
import { exactPage } from '@/lib/link'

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
    timeZone?: string | null
    city?: string | null
    happenedAtPrecision?: string | null
    title: string | null
  }
  locale: LocaleEnum
}) {
  const t = useTranslations('post')
  // A fallback post (e.g. English on /ja) keeps its own lang.
  const contentLang = fallbackLanguage(post.language, locale)
  const router = useRouter()
  const canGoBack = useCanGoBack()

  const backClass =
    'group mb-6 inline-flex h-11 items-center whitespace-nowrap gap-1.5 rounded-full bg-white pr-4 pl-3 text-sm font-medium text-zinc-600 shadow-card-soft ring-1 ring-tone-900/10 transition hover:text-tone-900 hover:ring-tone-900/25 xl:absolute xl:top-0 xl:right-full xl:mr-8 xl:mb-0'
  const backIcon = (
    <ArrowLeftIcon className="h-4 w-4 stroke-current transition group-hover:-translate-x-0.5" />
  )

  return (
    <Container className="bg-wash bg-no-repeat pt-6 sm:pt-12 lg:pt-20">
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
            <Link
              from="/$locale"
              to="/$locale"
              activeOptions={exactPage}
              className={backClass}
            >
              {backIcon}
              {t('backToTimeline')}
            </Link>
          )}
          {/* Reading progress; CSS scroll-driven, absent where unsupported. */}
          <div aria-hidden="true" className="reading-progress" />
          <article lang={langTag(contentLang)}>
            <header className="flex flex-col">
              <h1 className="mt-3 font-serif text-[1.625rem]/[1.4] font-bold tracking-tight text-tone-950 sm:text-4xl/tight lg:text-5xl/tight">
                {post.title}
              </h1>
              <p
                lang={contentLang && langTag(locale)}
                className="order-first flex items-center text-sm text-zinc-500 sm:text-base"
              >
                <span className="size-1.5 flex-none rounded-full bg-tone-400" />
                <EventWhen
                  full
                  locale={locale}
                  date={post.publishedAt}
                  timeZone={post.timeZone}
                  city={post.city}
                  precision={post.happenedAtPrecision}
                  className="ml-3"
                />
              </p>
            </header>
            {contentLang && (
              <p
                lang={langTag(locale)}
                className="mt-6 rounded-lg bg-zinc-50 px-3 py-2 text-sm text-zinc-600 ring-1 ring-zinc-900/5"
              >
                {t('fallbackNotice', {
                  language: languageName(contentLang, locale),
                })}
              </p>
            )}
            <div className="prose mt-6">{children}</div>
          </article>
        </div>
      </div>
    </Container>
  )
}
