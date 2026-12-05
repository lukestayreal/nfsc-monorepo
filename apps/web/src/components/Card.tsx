import { LocaleLink } from '@/i18n/LocaleLink'
import type { ComponentProps } from 'react'
import clsx from 'clsx'

function ChevronRightIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
      <path
        d="M6.75 5.75 9.25 8l-2.5 2.25"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

type CardLinkProps = Pick<ComponentProps<typeof LocaleLink>, 'to' | 'params'> & {
  children?: React.ReactNode
}

export function Card<T extends React.ElementType = 'div'>({
  as,
  className,
  children,
  ...props
}: Omit<React.ComponentPropsWithoutRef<T>, 'as' | 'className'> & {
  as?: T
  className?: string
}) {
  const Component = as ?? 'div'

  return (
    <Component
      {...props}
      className={clsx(className, 'group relative flex flex-col items-start')}
    >
      {children}
    </Component>
  )
}

Card.Link = function CardLink({ children, ...props }: CardLinkProps) {
  return (
    <>
      <div className="absolute -inset-x-4 -inset-y-3 z-0 scale-95 bg-linear-to-r from-flag-50 to-flag-50/0 opacity-0 transition group-hover:scale-100 group-hover:opacity-100 sm:-inset-x-6 sm:rounded-2xl" />
      <LocaleLink {...props}>
        <span className="absolute -inset-x-4 -inset-y-3 z-20 sm:-inset-x-6 sm:rounded-2xl" />
        <span className="relative z-10 flex items-start justify-between gap-3">
          <span>{children}</span>
          <ChevronRightIcon className="mt-1 size-4 flex-none stroke-zinc-400 transition group-hover:translate-x-0.5 group-hover:stroke-flag-900" />
        </span>
      </LocaleLink>
    </>
  )
}

Card.Title = function CardTitle<T extends React.ElementType = 'h2'>({
  as,
  link,
  children,
}: Omit<React.ComponentPropsWithoutRef<T>, 'as' | 'href'> & {
  as?: T
  link?: Omit<CardLinkProps, 'children'>
}) {
  const Component = as ?? 'h2'

  return (
    <Component className="w-full text-base/7 font-semibold tracking-tight text-zinc-900 transition-colors group-hover:text-flag-900">
      {link ? <Card.Link {...link}>{children}</Card.Link> : children}
    </Component>
  )
}

Card.Description = function CardDescription({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <p className="relative z-10 mt-1.5 line-clamp-3 text-sm/6 text-zinc-600">
      {children}
    </p>
  )
}

Card.Eyebrow = function CardEyebrow<T extends React.ElementType = 'p'>({
  as,
  decorate = false,
  className,
  children,
  ...props
}: Omit<React.ComponentPropsWithoutRef<T>, 'as' | 'decorate'> & {
  as?: T
  decorate?: boolean
}) {
  const Component = as ?? 'p'

  return (
    <Component
      className={clsx(
        className,
        'relative z-10 order-first mb-1 flex items-center text-sm text-zinc-500',
        decorate && 'pl-3.5',
      )}
      {...props}
    >
      {decorate && (
        <span
          className="absolute inset-y-0 left-0 flex items-center"
          aria-hidden="true"
        >
          <span className="h-4 w-0.5 rounded-full bg-linear-to-b from-flag-600 to-flag-200" />
        </span>
      )}
      {children}
    </Component>
  )
}
