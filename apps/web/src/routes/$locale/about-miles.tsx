import { createFileRoute } from '@tanstack/react-router'
import { defaultLocale, isLocale } from '@nfsc/content'
import Banner from '@/components/banner'
import { CategoryNavigationMenu } from '@/components/category-navigation-menu'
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
  const { featuredPosts, posts, categories } = Route.useLoaderData()
  const loc = isLocale(locale) ? locale : defaultLocale

  return (
    <div className="overflow-hidden">
      <Container>
        <Banner />
        <FeaturedPosts featuredPosts={featuredPosts} locale={loc} />
        <div className="mt-16 pb-24">
          <CategoryNavigationMenu categories={categories} />
          <div>
            {posts?.length === 0 ? (
              <div>No Post Available</div>
            ) : (
              <div className="mt-6">
                <PostList posts={posts} locale={loc} />
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}
