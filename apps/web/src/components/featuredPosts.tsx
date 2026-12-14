import { Link } from '@tanstack/react-router'
import type { FEATURED_POSTS_QUERY_RESULT, LocaleEnum } from '@nfsc/content'
import { imageUrl } from '@/lib/image'
import { displayEventDate } from '@/lib/date'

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
    <div className="mt-12">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {featuredPosts?.map((post) => (
          <div
            key={post?.slug}
            className="group relative flex flex-col rounded-2xl border border-tone-100 bg-white p-1.5 shadow-card-soft transition duration-300 hover:-translate-y-0.5 hover:border-tone-200 hover:shadow-card"
          >
            <div className="overflow-hidden rounded-xl">
              {post?.mainImage && (
                <img
                  alt={post?.mainImage?.alt || post?.title || ''}
                  src={imageUrl(post?.mainImage, 1600)}
                  loading="lazy"
                  width={800}
                  height={800}
                  className="w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              )}
            </div>
            <div className="flex flex-1 flex-col px-4 pt-4 pb-5">
              <p className="text-xs text-zinc-500 tabular-nums">
                {displayEventDate(
                  locale,
                  post?.publishedAt ?? null,
                  post?.timeZone,
                  post?.happenedAtPrecision,
                  true,
                )}
              </p>
              <div className="mt-1.5 line-clamp-3 text-[0.9375rem]/7 font-medium text-zinc-900 group-hover:text-tone-950">
                <Link
                  from="/$locale"
                  to="/$locale/post/$slug"
                  params={{ slug: post?.slug ?? '' }}
                >
                  <span className="absolute inset-0" />
                  {post?.title}
                </Link>
              </div>
              <div className="mt-2 line-clamp-3 flex-1 text-sm/6 text-zinc-500">
                {post?.excerpt}
              </div>
              {post?.author && (
                <div className="mt-4 flex items-center gap-2 text-sm">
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
                  <p className="text-zinc-600">{post?.author?.name}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
