import { useTranslations } from 'use-intl'

export default function Banner() {
  const t = useTranslations('homePage')

  return (
    <div className="flex flex-col items-center justify-center pt-12 text-center sm:pt-16">
      <p className="inline-flex items-center rounded-full border border-tone-200 bg-white/70 px-3 py-1 text-xs font-medium text-tone-700 backdrop-blur">
        {t('eyebrow')}
      </p>
      <h1 className="text-ink mt-5 pb-1 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
        {t('title')}
      </h1>
    </div>
  )
}
