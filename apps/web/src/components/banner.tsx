import { useTranslations } from 'use-intl'

export default function Banner() {
  const t = useTranslations('homePage')

  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-5 text-center">
      <p className="inline-flex items-center gap-2 text-sm font-semibold text-tone-900">
        WiMG
      </p>
      <h1 className="text-ink pb-1 font-serif text-3xl font-bold tracking-tight sm:text-5xl">
        {t('title')}
      </h1>
    </div>
  )
}
