import { useTranslations } from 'use-intl'
import type {
  ALL_POSTS_QUERYResult,
  CATEGORIES_QUERYResult,
} from '@nfsc/content'
import { LocaleEnum } from '@nfsc/content'
import bannerEnImage from '@/images/banner-en.webp'
import bannerZhImage from '@/images/banner-zh.webp'
import { LocaleLink } from '@/i18n/LocaleLink'
import { displayDate, siteDate } from '@/lib/date'
import { repeatsTitle } from '@/lib/redundant'
import { Card } from './Card'
import Container from './container'
import { Section } from './Section'

function Appearance({
  title,
  description,
  event,
  slug,
}: {
  title: string
  description: string
  event: string
  slug: string
}) {
  // Many excerpts just repeat the title; show them only when they add something.
  const showDescription = !repeatsTitle(title, description)

  return (
    <Card as="article" className="py-3">
      <Card.Title
        as="h3"
        link={{ to: '/$locale/post/$slug', params: { slug } }}
      >
        {title}
      </Card.Title>
      <Card.Eyebrow decorate>{event}</Card.Eyebrow>
      {showDescription && <Card.Description>{description}</Card.Description>}
    </Card>
  )
}

export default function Timeline({
  posts,
  locale,
  order,
  categories,
}: {
  posts: ALL_POSTS_QUERYResult
  locale: LocaleEnum
  order: 'asc' | 'desc'
  categories: CATEGORIES_QUERYResult
}) {
  const t = useTranslations()
  const title = t('homePage.title')
  const categoryLabel = t('category.allCategories')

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
    <div className="bg-white">
      {/* The banner art carries the title; on phones crop it to a short strip. */}
      <h1 className="sr-only">{title}</h1>
      <div className="overflow-hidden bg-zinc-900 lg:m-4 lg:rounded-2xl">
        <img
          src={locale === 'en' ? bannerEnImage : bannerZhImage}
          alt=""
          width={1952}
          height={998}
          fetchPriority="high"
          className="h-36 w-full object-cover sm:h-auto"
        />
      </div>
      <Container className="mt-4 sm:mt-8">
        <nav
          aria-label={categoryLabel}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {categories.map((category) => {
            if (!category.slug) return null
            const slug = category.slug
            return (
              <LocaleLink
                key={slug}
                to="/$locale"
                search={(prev: { order?: 'asc' | 'desc' }) => ({
                  ...prev,
                  category: slug,
                })}
                className="inline-flex h-11 flex-none items-center rounded-full bg-zinc-100 px-4 text-sm font-medium whitespace-nowrap text-zinc-700 transition hover:bg-zinc-200"
              >
                {category.title}
              </LocaleLink>
            )
          })}
        </nav>
      </Container>
      {postsGroupByYear.map((item) => (
        <Container key={item.year} className="mt-8 sm:mt-12">
          <Section title={String(item.year)}>
            {item.posts.map((post) => (
              <Appearance
                key={post.slug}
                slug={post.slug ?? ''}
                title={post.title ?? ''}
                description={post.excerpt ?? ''}
                event={displayDate(locale, post.publishedAt)}
              />
            ))}
          </Section>
        </Container>
      ))}
    </div>
  )
}
