import { ExternalLinkIcon } from 'lucide-react'
import { useTranslations } from 'use-intl'
import type { LocaleEnum, POST_PAGE_QUERY_RESULT } from '@nfsc/content'
import { displayDate } from '@/lib/date'

type NewsList = NonNullable<POST_PAGE_QUERY_RESULT>['newsCoverage']

/**
 * Post page: outside news reports of the event, each as its headline (kept in
 * the original language) with the outlet and date beneath.
 */
export const NewsCoverage = ({
  news,
  locale,
}: {
  news: NewsList
  locale: LocaleEnum
}) => {
  const t = useTranslations('post')
  const list = (news ?? []).filter((n) => n.url && n.title)
  if (!list.length) return null

  return (
    <aside
      aria-labelledby="news-coverage"
      className="not-prose mt-10 border-t border-zinc-100 pt-6"
    >
      <h2 id="news-coverage" className="text-sm font-semibold text-zinc-700">
        {t('newsCoverage')}
      </h2>
      <ul className="mt-3 space-y-3 text-sm">
        {list.map((item) => (
          <li key={item._key}>
            <a
              href={item.url!}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="group font-medium text-zinc-900 no-underline hover:text-tone-950"
            >
              {item.title}
              <ExternalLinkIcon
                aria-hidden="true"
                className="ml-1.5 inline-block size-3.5 -translate-y-px align-middle text-zinc-300 group-hover:text-tone-900"
              />
            </a>
            <p className="mt-0.5 text-zinc-500">
              {item.outlet}
              {item.publishedAt && (
                <>
                  <span className="text-zinc-300"> · </span>
                  <time dateTime={item.publishedAt}>
                    {displayDate(locale, item.publishedAt)}
                  </time>
                </>
              )}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-zinc-400">{t('newsCoverageNote')}</p>
    </aside>
  )
}
