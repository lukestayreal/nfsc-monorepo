import * as React from 'react'
import { useTranslations } from 'use-intl'
import type { CATEGORIES_QUERYResult } from '@nfsc/content'
import { cn } from '@/lib/utils'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import { LocaleLink } from '@/i18n/LocaleLink'

export function CategoryNavigationMenu({
  categories,
}: {
  categories: CATEGORIES_QUERYResult
}) {
  const t = useTranslations('category')

  if (categories?.length === 0) return null

  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>{t('allCategories')}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[270px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
              {categories?.map((category) => (
                <ListItem
                  key={category?.slug}
                  slug={category?.slug ?? ''}
                  title={category?.title ? category?.title : ''}
                >
                  {category.title}
                </ListItem>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

function ListItem({
  className,
  title,
  slug,
  children,
}: {
  className?: string
  title: string
  slug: string
  children?: React.ReactNode
}) {
  return (
    <li>
      <NavigationMenuLink asChild>
        <LocaleLink
          to="/$locale/category/$slug"
          params={{ slug }}
          className={cn(
            'my-1 block rounded-md p-3 leading-none no-underline transition-colors outline-none select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
            className,
          )}
        >
          <div className="text-sm leading-none font-medium">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </LocaleLink>
      </NavigationMenuLink>
    </li>
  )
}
