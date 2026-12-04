import { createFileRoute } from '@tanstack/react-router'
import { pickLocale } from '@/lib/locale'

// Redirect by Accept-Language. Must never be shared-cached across languages.
export const Route = createFileRoute('/')({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(null, {
          status: 307,
          headers: {
            location: `/${pickLocale(request.headers.get('accept-language'))}`,
            vary: 'Accept-Language',
            'cache-control': 'private, no-store',
          },
        }),
    },
  },
})
