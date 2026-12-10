import { createFileRoute } from '@tanstack/react-router'
import Banner from '@/components/banner'
import { useTranslations } from 'use-intl'
import { ButtonLink } from '@/components/button'
import Container from '@/components/container'
import FeaturedPosts from '@/components/featuredPosts'
import { PostList } from '@/components/post-list'
import { RelatedSites } from '@/components/related-sites'
import { getAboutMilesData } from '@/lib/content.functions'
import { pageHeaders } from '@/lib/cache'
import { aboutTitle, pageLinks, siteHead } from '@/lib/seo'
import { exactPage } from '@/lib/link'

export const Route = createFileRoute('/$locale/about-miles')({
  loader: ({ params }) =>
    getAboutMilesData({
      data: { locale: params.locale },
    }),
  head: ({ params }) => ({
    ...siteHead(
      params.locale,
      `/${params.locale}/about-miles`,
      aboutTitle(params.locale),
    ),
    links: pageLinks(params.locale, '/about-miles'),
  }),
  headers: pageHeaders,
  component: AboutMilesPage,
})

function AboutMilesPage() {
  const { locale } = Route.useParams()
  const t = useTranslations('about')
  const { featuredPosts, posts, relatedSites } = Route.useLoaderData()

  return (
    <div className="overflow-hidden bg-wash bg-no-repeat">
      <Container>
        <Banner />
        <FeaturedPosts featuredPosts={featuredPosts} locale={locale} />
        <div className="mt-12 pb-16">
          {posts?.length > 0 && <PostList posts={posts} locale={locale} />}
          <ButtonLink
            from="/$locale"
            to="/$locale"
            activeOptions={exactPage}
            className="mt-8 w-full sm:w-auto"
          >
            {t('viewTimeline')}
          </ButtonLink>
          <RelatedSites sites={relatedSites} />
        </div>
      </Container>
    </div>
  )
}
