import { Link } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import type { CATEGORY_POST_RESULT, LocaleEnum } from '@nfsc/content'
import { imageUrl } from '@/lib/image'
import { displayEventDate } from '@/lib/date'
import { repeatsTitle } from '@/lib/redundant'

/** Compact dated rows; the whole row is the link. */
export const PostList = ({
  posts,
  locale,
}: {
  posts: CATEGORY_POST_RESULT
  locale: LocaleEnum
}) => (
  <ul className="divide-y divide-zinc-100 border-y border-zinc-100">
    {posts?.map((post) => (
      <li key={post?.slug}>
        <Link
          from="/$locale"
          to="/$locale/post/$slug"
          params={{ slug: post?.slug ?? '' }}
          className="group -mx-3 my-1 grid grid-cols-1 gap-1 rounded-xl px-3 py-4 transition hover:bg-linear-to-r hover:from-tone-50 hover:to-white sm:grid-cols-[9rem_1fr_auto] sm:gap-6"
        >
          <div className="text-xs text-zinc-500 tabular-nums sm:pt-1 sm:text-sm">
            {displayEventDate(
              locale,
              post?.publishedAt ?? null,
              post?.timeZone,
              post?.happenedAtPrecision,
              true,
            )}
            {post?.author && (
              <span className="mt-2 hidden items-center gap-2 text-zinc-600 sm:flex">
                {post.author.image && (
                  <img
                    src={imageUrl(post.author.image, 100)}
                    loading="lazy"
                    alt=""
                    width={24}
                    height={24}
                    className="size-5 rounded-full object-cover"
                  />
                )}
                {post.author.name}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <h2 className="text-[0.9375rem]/7 font-medium text-zinc-900 group-hover:text-tone-950">
              {post?.title}
            </h2>
            {!repeatsTitle(post?.title, post?.excerpt) && (
              <p className="mt-1 line-clamp-2 text-sm/6 text-zinc-600">
                {post?.excerpt}
              </p>
            )}
          </div>
          <ChevronRightIcon
            aria-hidden="true"
            className="mt-1.5 hidden size-4 flex-none text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-tone-900 sm:block"
          />
        </Link>
      </li>
    ))}
  </ul>
)
