import { createFileRoute, retainSearchParams } from '@tanstack/react-router'
import Timeline from '@/components/timeline'
import { getTimelineData } from '@/lib/content.functions'
import { pageHeaders } from '@/lib/cache'
import { validateHomeSearch } from '@/lib/home-search'
import { pageLinks } from '@/lib/seo'

export const Route = createFileRoute('/$locale/')({
  validateSearch: validateHomeSearch,
  // Keep the chosen sort order on every link back to the timeline
  // (category chips), without each link copying it by hand.
  search: { middlewares: [retainSearchParams(['order'])] },
  // Only what the loader uses: `order` is applied client-side, so toggling it
  // must not refetch.
  loaderDeps: ({ search }) => ({ category: search.category }),
  loader: ({ params, deps }) =>
    getTimelineData({
      data: {
        locale: params.locale,
        category: deps.category,
      },
    }),
  // Meta comes from the parent `/$locale` route; links are leaf-only.
  head: ({ params }) => ({ links: pageLinks(params.locale, '') }),
  headers: pageHeaders,
  component: HomePage,
})

function HomePage() {
  const { locale } = Route.useParams()
  const { order = 'asc' } = Route.useSearch()
  const { posts, categories, activeCategory, total } = Route.useLoaderData()
  return (
    <Timeline
      posts={posts}
      locale={locale}
      order={order}
      categories={categories}
      category={activeCategory}
      total={total}
    />
  )
}
