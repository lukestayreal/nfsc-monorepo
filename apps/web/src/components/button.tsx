import clsx from 'clsx'
import { LocaleLink } from '@/i18n/LocaleLink'
import type { ComponentProps } from 'react'

const variantStyles = {
  primary:
    'bg-zinc-800 font-semibold text-zinc-100 hover:bg-zinc-700 active:bg-zinc-800 active:text-zinc-100/70',
  secondary:
    'bg-zinc-50 font-medium text-zinc-900 hover:bg-zinc-100 active:bg-zinc-100 active:text-zinc-900/60',
}

type ButtonProps = {
  variant?: keyof typeof variantStyles
} & (
  | (React.ComponentPropsWithoutRef<'button'> & { to?: undefined })
  | ComponentProps<typeof LocaleLink>
)

export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonProps) {
  className = clsx(
    'inline-flex items-center gap-2 justify-center min-h-11 rounded-md py-2 px-4 text-sm outline-offset-2 transition active:transition-none',
    variantStyles[variant],
    className,
  )

  return props.to === undefined ? (
    <button
      className={className}
      {...(props as React.ComponentPropsWithoutRef<'button'>)}
    />
  ) : (
    <LocaleLink className={className} {...props} />
  )
}
