import clsx from 'clsx'
import { LocaleLink } from '@/i18n/LocaleLink'
import type { ComponentProps } from 'react'

const variantStyles = {
  primary:
    'bg-sheen font-semibold text-white shadow-flag hover:brightness-125 active:brightness-100 active:text-white/70',
  secondary:
    'bg-flag-50 font-medium text-flag-900 hover:bg-flag-100 active:bg-flag-100 active:text-flag-900/60',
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
