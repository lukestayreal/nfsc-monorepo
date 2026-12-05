import { useTranslations } from 'use-intl'

export default function Banner() {
  const t = useTranslations('homePage')

  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-5 text-center">
      <p className="text-sm font-semibold text-zinc-500">WiMG</p>
      <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{t('title')}</h1>
    </div>
  )
}
