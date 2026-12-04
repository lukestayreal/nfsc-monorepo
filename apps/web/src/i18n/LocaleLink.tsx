import { Link, type LinkProps } from '@tanstack/react-router'
import type { ComponentPropsWithoutRef } from 'react'
import { useLocale } from './useLocale'

type LocaleLinkProps = Omit<LinkProps, 'params'> &
  Omit<ComponentPropsWithoutRef<'a'>, keyof LinkProps> & {
    params?: Record<string, string>
  }

/** Router Link that fills in the current `locale` path param. */
export function LocaleLink({ params, ...props }: LocaleLinkProps) {
  const locale = useLocale()
  return <Link {...(props as LinkProps)} params={{ locale, ...params }} />
}
