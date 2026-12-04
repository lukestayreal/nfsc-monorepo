import { useTranslations } from 'use-intl'
import type { GET_OTHERS_POSTS_QUERYResult, LocaleEnum } from '@nfsc/content'
import { LocaleLink } from '@/i18n/LocaleLink'
import { imageDimensions, imageSrcSet, imageUrl } from '@/lib/image'
import { displayDate } from '@/lib/date'

export default function OtherPosts({
  otherPosts,
  locale,
}: {
  otherPosts: GET_OTHERS_POSTS_QUERYResult
  locale: LocaleEnum
}) {
  const t = useTranslations('post')

  if (!otherPosts?.length) return null

  return (
    <section className="border-t border-zinc-100 pt-10">
      <h2 className="mb-5 text-lg font-semibold text-zinc-900">
        {t('youMayAlsoLike')}
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {otherPosts.map((post, index) => {
          const size = imageDimensions(post?.mainImage)
          return (
            <article
              key={post?.slug?.current ?? index}
              className="group relative overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/5"
            >
              {post?.mainImage && (
                <div className="overflow-hidden bg-zinc-100">
                  <img
                    src={imageUrl(post.mainImage, 640)}
                    srcSet={imageSrcSet(post.mainImage, [400, 640, 960])}
                    sizes="(min-width: 640px) 336px, calc(100vw - 2rem)"
                    loading="lazy"
                    width={size?.width ?? 1280}
                    height={size?.height ?? 720}
                    alt={post?.title ?? ''}
                    className="w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div className="p-4">
                <p className="text-xs text-zinc-500">
                  {displayDate(locale, post?.publishedAt)}
                </p>
                {post?.slug && (
                  <h3 className="mt-1 line-clamp-2 text-[0.9375rem]/6 font-semibold text-zinc-900">
                    <LocaleLink
                      to="/$locale/post/$slug"
                      params={{ slug: post.slug.current ?? '' }}
                    >
                      <span className="absolute inset-0" />
                      {post?.title}
                    </LocaleLink>
                  </h3>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
