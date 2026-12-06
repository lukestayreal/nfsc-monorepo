import { Link } from '@tanstack/react-router'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { ArticleLayout } from '@/components/ArticleLayout'
import Markdown from '@/components/markdown'
import { PostNavigation } from '@/components/post-navigation'
import { messages } from '@/i18n/messages'
import { getPostPage } from '@/lib/content.functions'
import { pageHeaders } from '@/lib/cache'
import { imageDimensions, imageSrcSet, imageUrl } from '@/lib/image'
import { postHead } from '@/lib/seo'
import { repeatsTitle } from '@/lib/redundant'

export const Route = createFileRoute('/$locale/post/$slug')({
  loader: async ({ params }) => {
    const page = await getPostPage({
      data: {
        locale: params.locale,
        slug: params.slug,
      },
    })
    if (!page) throw notFound()
    return page
  },
  head: ({ params, loaderData }) => {
    const { locale } = params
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
  const { locale, slug } = Route.useParams()
  const { post, previous, next, related, relatedCategory } =
    Route.useLoaderData()

  const mainImageSize = imageDimensions(post?.mainImage)
  // Many posts have a one-line body identical to the title; don't repeat it.
  const showBody = !repeatsTitle(post.title, post.body)

  return (
    <ArticleLayout post={post} locale={locale}>
      {(post?.author || (post?.categories?.length ?? 0) > 0) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {post?.author && (
            <div className="flex items-center gap-2 text-sm text-zinc-700">
              {post?.author?.image && (
                <img
                  src={imageUrl(post?.author?.image, 64)}
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 rounded-full object-cover"
                />
              )}
              {post?.author?.name}
            </div>
          )}
          {post?.categories?.map((category) => (
            <Link
              from="/$locale/post/$slug"
              key={category?.slug}
              to="/$locale"
              search={{ category: category?.slug ?? undefined }}
              className="inline-flex h-9 items-center rounded-full bg-flag-50 px-3 text-sm font-medium text-flag-800 no-underline ring-1 ring-flag-100 transition hover:bg-flag-100"
            >
              {category?.title}
            </Link>
          ))}
        </div>
      )}
      {post?.mainImage && (
        <img
          src={imageUrl(post.mainImage, 1280)}
          srcSet={imageSrcSet(post.mainImage, [640, 960, 1280])}
          sizes="(min-width: 768px) 672px, calc(100vw - 2rem)"
          width={mainImageSize?.width ?? 1280}
          height={mainImageSize?.height ?? 720}
          alt={post.excerpt || post.title || ''}
          className="w-full rounded-2xl bg-flag-50 object-cover shadow-flag"
        />
      )}
      {showBody && <Markdown>{post.body ?? undefined}</Markdown>}
      <PostNavigation
        slug={slug}
        previous={previous}
        next={next}
        related={related}
        relatedCategory={relatedCategory}
        locale={locale}
      />
    </ArticleLayout>
  )
}
