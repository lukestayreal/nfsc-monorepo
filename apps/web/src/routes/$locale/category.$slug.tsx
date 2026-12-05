import { createFileRoute, redirect } from '@tanstack/react-router'

// Categories are filters on the timeline now. Old /category/<slug> links
// (shared, indexed) move permanently to the filtered home page.
export const Route = createFileRoute('/$locale/category/$slug')({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: '/$locale',
      params: { locale: params.locale },
      search: { category: params.slug },
      statusCode: 301,
    })
  },
})
