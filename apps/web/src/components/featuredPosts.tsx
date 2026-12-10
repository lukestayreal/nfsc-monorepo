import { Link } from '@tanstack/react-router'
import type { FEATURED_POSTS_QUERY_RESULT, LocaleEnum } from '@nfsc/content'
import { imageUrl } from '@/lib/image'
import { displayDate } from '@/lib/date'

export default function FeaturedPosts({
  featuredPosts,
  locale,
}: {
  featuredPosts: FEATURED_POSTS_QUERY_RESULT
  locale: LocaleEnum
}) {
  if (featuredPosts?.length === 0) {
    return null
  }

  return (
    <div className="mt-10">
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {featuredPosts?.map((post) => (
          <div
            key={post?.slug}
            className="group relative flex flex-col rounded-3xl bg-white p-2 shadow-card-soft ring-1 ring-tone-900/10 transition hover:-translate-y-1 hover:shadow-card"
          >
            <div className="overflow-hidden rounded-2xl">
              {post?.mainImage && (
                <img
                  alt={post?.mainImage?.alt || post?.title || ''}
                  src={imageUrl(post?.mainImage, 1600)}
                  loading="lazy"
                  width={800}
                  height={800}
                  className="aspect-auto w-full rounded-2xl object-cover duration-500 group-hover:scale-110"
                />
              )}
            </div>
            <div className="flex flex-1 flex-col p-8">
              <p className="text-sm/5 text-gray-700">
                {displayDate(locale, post?.publishedAt)}
              </p>
              <div className="mt-2 font-serif text-base/7 font-semibold text-tone-950">
                <Link
                  from="/$locale"
                  to="/$locale/post/$slug"
                  params={{ slug: post?.slug ?? '' }}
                >
                  <span className="absolute inset-0" />
                  {post?.title}
                </Link>
              </div>
              <div className="mt-2 flex-1 text-sm/6 text-gray-500">
                {post?.excerpt}
              </div>
              {post?.author && (
                <div className="mt-6 flex items-center gap-3">
                  {post?.author?.image && (
                    <img
                      src={imageUrl(post?.author?.image, 100)}
                      loading="lazy"
                      alt=""
                      width={50}
                      height={50}
                      className="aspect-square size-6 rounded-full object-cover"
                    />
                  )}
                  <p className="text-gray-700">{post?.author?.name}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
