import { Link } from '@tanstack/react-router'
import { useTranslations } from 'use-intl'
import { exactPage, NAV_LINKS } from '@/lib/link'
import { useLocale } from '@/i18n/useLocale'

function GitHubIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path
        fillRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        clipRule="evenodd"
      />
    </svg>
  )
}

function YouTubeIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

const linkClass =
  'inline-flex h-11 items-center px-2 text-sm text-tone-100/75 transition hover:text-white'

export default function Footer() {
  const t = useTranslations()
  // Explicit, not `from`: on a 404 under an unknown /{locale} the URL's
  // param is not a locale, the shell's is.
  const locale = useLocale()

  return (
    <footer className="relative mt-16 overflow-hidden bg-night text-white">
      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-10 sm:flex-row sm:justify-between sm:px-8">
        <span className="inline-flex items-center gap-2 text-base font-bold tracking-tight">
          WiMG
        </span>
        <nav
          className="flex flex-wrap items-center justify-center gap-2"
          aria-label="Footer"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              params={{ locale }}
              to={item.to}
              activeOptions={exactPage}
              className={linkClass}
            >
              {t(`header.${item.label}`)}
            </Link>
          ))}
          <a
            href="https://github.com/lukestayreal/nfsc-monorepo/tree/main/apps/web"
            className={linkClass}
          >
            <GitHubIcon aria-hidden="true" className="mr-1.5 size-5" />
            GitHub
          </a>
          <a
            href="https://www.youtube.com/@whoismilesguo"
            className={linkClass}
          >
            <YouTubeIcon aria-hidden="true" className="mr-1.5 size-5" />
            YouTube
          </a>
        </nav>
        <p className="text-center text-sm text-tone-200/70">
          {t('footer.openSource')}
        </p>
      </div>
      <p className="relative mx-auto max-w-3xl border-t border-white/10 px-4 py-5 text-center text-xs/5 text-tone-200/60 sm:px-8">
        {t('footer.disclaimer')}
      </p>
    </footer>
  )
}
