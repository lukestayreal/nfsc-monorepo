import { ExternalLinkIcon } from 'lucide-react'
import { useTranslations } from 'use-intl'
import type {
  POST_PAGE_QUERY_RESULT,
  RELATED_SITES_QUERY_RESULT,
} from '@nfsc/content'

const TOPICS = ['virusOrigin', 'vaccine', 'news', 'other'] as const
type Topic = (typeof TOPICS)[number]
const isTopic = (t: string): t is Topic =>
  (TOPICS as readonly string[]).includes(t)

type SupportingSourceList =
  NonNullable<POST_PAGE_QUERY_RESULT>['supportingSources']
type Site =
  RELATED_SITES_QUERY_RESULT[number] | NonNullable<SupportingSourceList>[number]
type LinkedSite = Site & { url: string }

const withUrl = (sites: Site[] | null | undefined) =>
  (sites ?? []).filter((s): s is LinkedSite => !!s?.url)

/**
 * "Name role · Name role": the role is set apart by colour, not punctuation,
 * so it reads the same in every language.
 */
const People = ({
  people,
  className,
}: {
  people: Site['people']
  className?: string
}) => {
  const named = people?.filter((p) => p.name) ?? []
  if (!named.length) return null
  return (
    <p className={className}>
      {named.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="text-zinc-300"> · </span>}
          {/* One unit, so a role never wraps away from its name. */}
          <span className="inline-block">
            <span className="text-zinc-700">{p.name}</span>
            {p.role && <span className="text-zinc-500"> {p.role}</span>}
          </span>
        </span>
      ))}
    </p>
  )
}

const ExternalName = ({ site }: { site: LinkedSite }) => (
  <a
    href={site.url}
    target="_blank"
    rel="noopener noreferrer nofollow"
    className="group font-medium text-zinc-900 no-underline hover:text-tone-950"
  >
    {site.name}
    {/* Inline so it follows the last word when a long name wraps. */}
    <ExternalLinkIcon
      aria-hidden="true"
      className="ml-1.5 inline-block size-3.5 -translate-y-px align-middle text-zinc-300 group-hover:text-tone-900"
    />
  </a>
)

/** About page: every related site as a card with people and topic tags. */
export const RelatedSites = ({
  sites,
}: {
  sites: RELATED_SITES_QUERY_RESULT
}) => {
  const t = useTranslations('about')
  const list = withUrl(sites)
  if (!list.length) return null

  return (
    <section aria-labelledby="related-sites" className="mt-16">
      <h2
        id="related-sites"
        className="font-serif text-xl font-semibold text-zinc-900"
      >
        {t('relatedSites')}
      </h2>
      <p className="mt-1 text-sm text-zinc-500">{t('relatedSitesNote')}</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {list.map((site) => (
          <li
            key={site._id}
            className="rounded-2xl border border-zinc-100 p-5 transition hover:border-tone-200"
          >
            <ExternalName site={site} />
            <People people={site.people} className="mt-1 text-sm" />
            {site.description && (
              <p className="mt-2 text-sm/6 text-zinc-600">{site.description}</p>
            )}
            {!!site.topics?.length && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {site.topics.filter(isTopic).map((topic) => (
                  <li
                    key={topic}
                    className="rounded-full bg-tone-50 px-2.5 py-0.5 text-xs text-tone-900"
                  >
                    {t(`topics.${topic}`)}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * Post page: the sites backing this post, a quiet list under the body so the
 * post itself stays the focus.
 */
export const SupportingSources = ({
  sites,
}: {
  sites: SupportingSourceList
}) => {
  const t = useTranslations('post')
  const tAbout = useTranslations('about')
  const list = withUrl(sites)
  if (!list.length) return null

  return (
    <aside
      aria-labelledby="supporting-sources"
      className="not-prose mt-10 border-t border-zinc-100 pt-6"
    >
      <h2
        id="supporting-sources"
        className="text-sm font-semibold text-zinc-700"
      >
        {t('supportingSources')}
      </h2>
      <ul className="mt-3 space-y-3 text-sm">
        {list.map((site) => (
          <li key={site._id}>
            <ExternalName site={site} />
            <People people={site.people} className="mt-0.5" />
            {site.description && (
              <p className="mt-0.5 text-zinc-500">{site.description}</p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-zinc-400">{tAbout('relatedSitesNote')}</p>
    </aside>
  )
}
