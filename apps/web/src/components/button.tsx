import { createLink } from '@tanstack/react-router'
import clsx from 'clsx'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'

const variantStyles = {
  primary:
    'bg-sheen font-semibold text-white shadow-flag hover:brightness-125 active:brightness-100 active:text-white/70',
  secondary:
    'bg-flag-50 font-medium text-flag-900 hover:bg-flag-100 active:bg-flag-100 active:text-flag-900/60',
}

type ButtonAnchorProps = ComponentPropsWithoutRef<'a'> & {
  variant?: keyof typeof variantStyles
}

const ButtonAnchor = forwardRef<HTMLAnchorElement, ButtonAnchorProps>(
  function ButtonAnchor({ variant = 'primary', className, ...props }, ref) {
    return (
      <a
        ref={ref}
        {...props}
        className={clsx(
          'inline-flex items-center gap-2 justify-center min-h-11 rounded-md py-2 px-4 text-sm outline-offset-2 transition active:transition-none',
          variantStyles[variant],
          className,
        )}
      />
    )
  },
)

/** A router Link styled as a button; `to`/`params`/`search` are type-checked. */
export const ButtonLink = createLink(ButtonAnchor)
