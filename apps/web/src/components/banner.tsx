import { useTranslations } from 'use-intl'
import { BrandMark } from './brand-mark'

export default function Banner() {
  const t = useTranslations('homePage')

  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-5 text-center">
      <p className="inline-flex items-center gap-2 text-sm font-semibold text-flag-900">
        <BrandMark />
        WiMG
      </p>
      <h1 className="text-ink pb-1 text-3xl font-bold tracking-tight sm:text-5xl">
        {t('title')}
      </h1>
    </div>
  )
}
