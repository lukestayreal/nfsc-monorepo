import { createFileRoute } from '@tanstack/react-router'
import { isLocale, defaultLocale } from '@nfsc/content'
import Timeline from '@/components/timeline'
import { getTimelineData } from '@/lib/content.functions'
import { PAGE_CACHE_CONTROL } from '@/lib/cache'
import { validateHomeSearch } from '@/lib/home-search'

export const Route = createFileRoute('/$locale/')({
  validateSearch: validateHomeSearch,
  loaderDeps: ({ search }) => ({
    category: search.category,
    order: search.order ?? 'asc',
  }),
  loader: ({ params, deps }) =>
    getTimelineData({
      data: {
        locale: isLocale(params.locale) ? params.locale : defaultLocale,
        category: deps.category,
      },
    }),
  headers: () => ({ 'cache-control': PAGE_CACHE_CONTROL }),
  component: HomePage,
})

function HomePage() {
  const { locale } = Route.useParams()
  const { order = 'asc' } = Route.useSearch()
  const { posts, categories } = Route.useLoaderData()
  return (
    <Timeline
      posts={posts}
      locale={isLocale(locale) ? locale : defaultLocale}
      order={order}
      categories={categories}
    />
  )
}
