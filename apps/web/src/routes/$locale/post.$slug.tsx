import { createFileRoute, notFound } from '@tanstack/react-router'
import { defaultLocale, isLocale } from '@nfsc/content'
import { ArticleLayout } from '@/components/ArticleLayout'
import Markdown from '@/components/markdown'
import OtherPosts from '@/components/otherPosts'
import { messages } from '@/i18n/messages'
import { LocaleLink } from '@/i18n/LocaleLink'
import { getPostPage } from '@/lib/content.functions'
import { pageHeaders } from '@/lib/cache'
import { imageUrl } from '@/lib/image'
import { postHead } from '@/lib/seo'

export const Route = createFileRoute('/$locale/post/$slug')({
  loader: async ({ params }) => {
    const page = await getPostPage({
      data: {
        locale: isLocale(params.locale) ? params.locale : defaultLocale,
        slug: params.slug,
      },
    })
    if (!page) throw notFound()
    return page
  },
  head: ({ params, loaderData }) => {
    const locale = isLocale(params.locale) ? params.locale : defaultLocale
    return loaderData
      ? postHead(loaderData.post, locale, `/${locale}/post/${encodeURIComponent(params.slug)}`)
      : {
          meta: [
            { title: 'Post not found' },
            {
              name: 'description',
              content: messages[locale].metadata.description,
            },
          ],
        }
  },
  headers: pageHeaders,
  component: PostPage,
})

function PostPage() {
  const { locale } = Route.useParams()
  const { post, otherPosts } = Route.useLoaderData()
  const loc = isLocale(locale) ? locale : defaultLocale

  return (
    <ArticleLayout post={post} locale={loc}>
      <div className="overflow-hidden py-1">
        <div className="flex flex-wrap items-center gap-5 max-lg:justify-between lg:flex-col lg:items-start">
          {post?.author && (
            <div className="mt-6 flex items-center gap-3">
              {post?.author?.image && (
                <img
                  src={imageUrl(post?.author?.image, 100)}
                  alt="authorImage"
                  width={50}
                  height={50}
                  className="aspect-square size-6 rounded-full object-cover"
                />
              )}
              <p className="text-gray-700">{post?.author?.name}</p>
            </div>
          )}
          {Array.isArray(post?.categories) && (
            <div className="my-2 flex flex-wrap gap-2 py-1">
              {post?.categories?.map((category) => (
                <LocaleLink
                  key={category?.slug}
                  to="/$locale/category/$slug"
                  params={{ slug: category?.slug ?? '' }}
                  className="rounded-full border border-dotted border-gray-300 bg-gray-50 px-2 text-sm/6 font-medium text-gray-500"
                >
                  {category?.title}
                </LocaleLink>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col">
          <div className="text-gray-700">
            <div className="max-w-2xl xl:mx-auto">
              {post?.mainImage && (
                <img
                  src={imageUrl(post?.mainImage, 2480)}
                  width={1240}
                  height={780}
                  className="mb-10 aspect-auto rounded-2xl object-cover shadow-xl"
                  alt="postMainImage"
                />
              )}
              {post.body && <Markdown>{post.body}</Markdown>}
            </div>
          </div>
        </div>
      </div>
      <OtherPosts otherPosts={otherPosts} locale={loc} />
    </ArticleLayout>
  )
}
