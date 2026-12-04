import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { PAGE_CACHE_CONTROL } from '@/lib/cache'

const getPostCount = createServerFn({ method: 'GET' }).handler(async () => {
  const { sanityClient } = await import('@/lib/sanity.server')
  return sanityClient.fetch<number>('count(*[_type == "post"])')
})

export const Route = createFileRoute('/')({
  loader: () => getPostCount(),
  headers: () => ({ 'cache-control': PAGE_CACHE_CONTROL }),
  component: Home,
})

function Home() {
  const count = Route.useLoaderData()
  return (
    <main>
      <h1>Who is Miles Guo</h1>
      <p>
        Posts: <span data-testid="post-count">{count}</span>
      </p>
    </main>
  )
}
