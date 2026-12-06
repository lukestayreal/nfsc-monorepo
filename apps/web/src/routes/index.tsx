import { createFileRoute } from '@tanstack/react-router'
import { preferredLocale } from '@/lib/locale'

// Redirect by the picked language (cookie), else Accept-Language. Must never
// be shared-cached across languages.
export const Route = createFileRoute('/')({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(null, {
          status: 307,
          headers: {
            location: `/${preferredLocale(request)}`,
            vary: 'Accept-Language, Cookie',
            'cache-control': 'private, no-store',
          },
        }),
    },
  },
})
