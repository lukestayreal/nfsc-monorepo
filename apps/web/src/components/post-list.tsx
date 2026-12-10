import { Link } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import { useTranslations } from 'use-intl'
import type { CATEGORY_POST_RESULT, LocaleEnum } from '@nfsc/content'
import { imageUrl } from '@/lib/image'
import { displayDate } from '@/lib/date'
import { repeatsTitle } from '@/lib/redundant'

export const PostList = ({
  posts,
  locale,
}: {
  posts: CATEGORY_POST_RESULT
  locale: LocaleEnum
}) => {
  const t = useTranslations('post')

  return posts?.map((post) => {
    return (
      <div
        key={post?.slug}
        className="relative grid grid-cols-1 border-b border-b-gray-100 py-10 first:border-t first:border-t-gray-200 max-sm:gap-3 sm:grid-cols-3"
      >
        <div>
          <p className="text-sm/5 max-sm:text-gray-700 sm:font-medium">
            {displayDate(locale, post?.publishedAt)}
          </p>
          {post?.author && (
            <div className="mt-2.5 flex items-center gap-3">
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
        <div className="sm:col-span-2 sm:max-w-2xl">
          <h2 className="text-sm/5 font-medium">{post?.title}</h2>
          {!repeatsTitle(post?.title, post?.excerpt) && (
            <p className="mt-3 text-sm/6 text-zinc-600">{post?.excerpt}</p>
          )}
          <div className="mt-4">
            <Link
              from="/$locale"
              to="/$locale/post/$slug"
              params={{ slug: post?.slug ?? '' }}
              className="flex items-center gap-1 text-sm/5 font-medium text-flag-700 hover:text-flag-900"
            >
              <span className="absolute inset-4" />
              {t('readMore')}
              <ChevronRightIcon className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    )
  })
}
