import { createFileRoute } from '@tanstack/react-router'
import Timeline from '@/components/timeline'
import { getTimelineData } from '@/lib/content.functions'
import { pageHeaders } from '@/lib/cache'
import { validateHomeSearch } from '@/lib/home-search'

export const Route = createFileRoute('/$locale/')({
  validateSearch: validateHomeSearch,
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
  headers: pageHeaders,
  component: HomePage,
})

function HomePage() {
  const { locale } = Route.useParams()
  const { order = 'asc', category } = Route.useSearch()
  const { posts, categories } = Route.useLoaderData()
  return (
    <Timeline
      posts={posts}
      locale={locale}
      order={order}
      categories={categories}
      category={category}
    />
  )
}
