import { createLink } from '@tanstack/react-router'
import clsx from 'clsx'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'

const variantStyles = {
  primary:
    'bg-zinc-800 font-semibold text-zinc-100 hover:bg-zinc-700 active:bg-zinc-800 active:text-zinc-100/70',
  secondary:
    'bg-zinc-50 font-medium text-zinc-900 hover:bg-zinc-100 active:bg-zinc-100 active:text-zinc-900/60',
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
