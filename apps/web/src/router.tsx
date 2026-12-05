import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    // Start loading the next page's data on hover/touch.
    defaultPreload: 'intent',
    // Content changes rarely; don't refetch on every back/forward within 30s.
    defaultStaleTime: 30_000,
  })
}
