import { useTranslations } from 'use-intl'
import type { GET_OTHERS_POSTS_QUERYResult, LocaleEnum } from '@nfsc/content'
import { LocaleLink } from '@/i18n/LocaleLink'
import { imageUrl } from '@/lib/image'
import { displayDate } from '@/lib/date'

export default function OtherPosts({
  otherPosts,
  locale,
}: {
  otherPosts: GET_OTHERS_POSTS_QUERYResult
  locale: LocaleEnum
}) {
  const t = useTranslations('post')

  return (
    <>
      <p className="my-3 mb-5 py-2 text-xl font-semibold">
        {t('youMayAlsoLike')}
      </p>
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
        {otherPosts?.map((post, index) => (
          <div key={index} className="group relative">
            <div className="overflow-hidden rounded-tl-2xl rounded-tr-2xl">
              {post?.mainImage && (
                <img
                  src={imageUrl(post?.mainImage, 1000)}
                  loading="lazy"
                  width={500}
                  height={500}
                  alt="mainImage"
                  className="aspect-auto w-full rounded-tl-2xl rounded-tr-2xl object-cover shadow-xl duration-300 group-hover:scale-105"
                />
              )}
            </div>
            <div className="rounded-br-2xl rounded-bl-2xl bg-gray-100 p-5">
              {post?.slug && (
                <LocaleLink
                  to="/$locale/post/$slug"
                  params={{ slug: post.slug.current ?? '' }}
                >
                  <span className="absolute inset-0" />
                  <p className="mb-2 line-clamp-1 text-sm font-semibold">
                    {post?.title}
                  </p>
                </LocaleLink>
              )}
              <div className="flex flex-wrap items-center justify-between">
                {post?.author && (
                  <div className="flex items-center gap-3">
                    {post?.author?.image && (
                      <img
                        src={imageUrl(post?.author?.image, 100)}
                        loading="lazy"
                        alt="authorImage"
                        width={50}
                        height={50}
                        className="aspect-square size-6 rounded-full object-cover"
                      />
                    )}
                    <p className="text-gray-700">{post?.author?.name}</p>
                  </div>
                )}
                <p className="font-mono text-xs/5 font-semibold tracking-widest text-gray-500 uppercase">
                  {displayDate(locale, post?.publishedAt)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
