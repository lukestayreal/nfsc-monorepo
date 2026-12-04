import { createFileRoute } from '@tanstack/react-router'
import { defaultLocale, isLocale } from '@nfsc/content'
import Banner from '@/components/banner'
import { useTranslations } from 'use-intl'
import { Button } from '@/components/button'
import Container from '@/components/container'
import FeaturedPosts from '@/components/featuredPosts'
import { PostList } from '@/components/post-list'
import { getAboutMilesData } from '@/lib/content.functions'
import { pageHeaders } from '@/lib/cache'
import { siteHead } from '@/lib/seo'

export const Route = createFileRoute('/$locale/about-miles')({
  loader: ({ params }) =>
    getAboutMilesData({
      data: { locale: isLocale(params.locale) ? params.locale : defaultLocale },
    }),
  head: ({ params }) =>
    isLocale(params.locale)
      ? siteHead(params.locale, `/${params.locale}/about-miles`)
      : {},
  headers: pageHeaders,
  component: AboutMilesPage,
})

function AboutMilesPage() {
  const { locale } = Route.useParams()
  const t = useTranslations('about')
  const { featuredPosts, posts } = Route.useLoaderData()
  const loc = isLocale(locale) ? locale : defaultLocale

  return (
    <div className="overflow-hidden">
      <Container>
        <Banner />
        <FeaturedPosts featuredPosts={featuredPosts} locale={loc} />
        <div className="mt-12 pb-16">
          {posts?.length > 0 && <PostList posts={posts} locale={loc} />}
          <Button to="/$locale" className="mt-8 w-full sm:w-auto">
            {t('viewTimeline')}
          </Button>
        </div>
      </Container>
    </div>
  )
}
