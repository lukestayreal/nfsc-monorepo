import { createFileRoute } from '@tanstack/react-router'
import { FileX2 } from 'lucide-react'
import { defaultLocale, isLocale } from '@nfsc/content'
import { Button } from '@/components/button'
import { CategoryNavigationMenu } from '@/components/category-navigation-menu'
import Container from '@/components/container'
import { PostList } from '@/components/post-list'
import { getCategoryPage } from '@/lib/content.functions'
import { pageHeaders } from '@/lib/cache'
import { siteHead } from '@/lib/seo'

export const Route = createFileRoute('/$locale/category/$slug')({
  loader: ({ params }) =>
    getCategoryPage({
      data: {
        locale: isLocale(params.locale) ? params.locale : defaultLocale,
        slug: params.slug,
      },
    }),
  head: ({ params }) =>
    isLocale(params.locale)
      ? siteHead(params.locale, `/${params.locale}/category/${encodeURIComponent(params.slug)}`)
      : {},
  headers: pageHeaders,
  component: CategoryPage,
})

function CategoryPage() {
  const { locale, slug } = Route.useParams()
  const { category, posts, categories } = Route.useLoaderData()
  const loc = isLocale(locale) ? locale : defaultLocale

  return (
    <div>
      <Container>
        <div className="flex flex-col items-start gap-10 py-10 md:flex-row">
          <CategoryNavigationMenu categories={categories} />
          <div className="flex-1">
            {posts?.length > 0 ? (
              <div className="mt-2">
                <h2 className="text-lg font-medium">{category?.title}</h2>
                <PostList posts={posts} locale={loc} />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center">
                <div className="mb-4 rounded-full bg-muted p-3">
                  <FileX2
                    className="h-10 w-10 text-muted-foreground"
                    aria-hidden="true"
                  />
                </div>
                <h2 className="mb-2 text-xl font-semibold text-foreground">
                  No posts found
                </h2>
                <p className="mb-4 text-muted-foreground">
                  It seems there are no posts available for{' '}
                  <span className="font-semibold capitalize underline decoration-[1px] underline-offset-2">
                    {slug}
                  </span>{' '}
                  category.
                </p>
                <Button to="/$locale">Back to Home</Button>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}
