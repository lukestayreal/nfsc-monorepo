import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { ArticleLayout } from '@/components/ArticleLayout'
import Markdown from '@/components/markdown'
import { PostNavigation } from '@/components/post-navigation'
import { NewsCoverage } from '@/components/news-coverage'
import { SupportingSources } from '@/components/related-sites'
import { getPostPage } from '@/lib/content.functions'
import { pageHeaders } from '@/lib/cache'
import { imageDimensions, imageSrcSet, imageUrl } from '@/lib/image'
import { notFoundHead, postHead } from '@/lib/seo'
import { postPath } from '@/lib/site'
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
  head: ({ params: { locale, slug }, loaderData }) =>
    loaderData
      ? postHead(loaderData.post, locale, `/${locale}${postPath(slug)}`)
      : notFoundHead(locale),
  headers: pageHeaders,
  component: PostPage,
})

function PostPage() {
  const { locale, slug } = Route.useParams()
  const { post, previous, next, related, relatedCategory } =
    Route.useLoaderData()

  const { author, categories, mainImage } = post
  const mainImageSize = imageDimensions(mainImage)
  // Many posts have a one-line body identical to the title; don't repeat it.
  const showBody = !repeatsTitle(post.title, post.body)

  return (
    <ArticleLayout post={post} locale={locale}>
      {(author || (categories?.length ?? 0) > 0) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {author && (
            <div className="flex items-center gap-2 text-sm text-zinc-700">
              {author.image && (
                <img
                  src={imageUrl(author.image, 64)}
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 rounded-full object-cover"
                />
              )}
              {author.name}
            </div>
          )}
          {categories?.map((category) => (
            <Link
              from="/$locale/post/$slug"
              key={category?.slug}
              to="/$locale"
              search={{ category: category?.slug ?? undefined }}
              className="inline-flex h-9 items-center rounded-full bg-tone-50 px-3 text-sm font-medium text-tone-800 no-underline ring-1 ring-tone-100 transition hover:bg-tone-100"
            >
              {category?.title}
            </Link>
          ))}
        </div>
      )}
      {mainImage && (
        <img
          src={imageUrl(mainImage, 1280)}
          srcSet={imageSrcSet(mainImage, [640, 960, 1280])}
          sizes="(min-width: 768px) 672px, calc(100vw - 2rem)"
          width={mainImageSize?.width ?? 1280}
          height={mainImageSize?.height ?? 720}
          alt={post.excerpt || post.title || ''}
          className="w-full rounded-2xl bg-tone-50 object-cover shadow-card"
        />
      )}
      {showBody && <Markdown>{post.body ?? undefined}</Markdown>}
      <NewsCoverage news={post.newsCoverage} locale={locale} />
      <SupportingSources sites={post.supportingSources} />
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
