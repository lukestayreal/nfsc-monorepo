// Server-only: import this module exclusively from server function handlers,
// never from components, so SANITY_API_TOKEN can never reach the client bundle.
import { createClient } from '@sanity/client'

// Prefer process.env (Vercel build/runtime); fall back to import.meta.env
// (Vite-loaded .env.local in local dev).
function readEnv(name: string): string | undefined {
  return process.env[name] || (import.meta.env[name] as string | undefined) || undefined
}

function requireEnv(name: string): string {
  const value = readEnv(name)
  if (!value) throw new Error(`Missing required environment variable ${name}`)
  return value
}

export const sanityClient = createClient({
  projectId: requireEnv('VITE_SANITY_PROJECT_ID'),
  dataset: requireEnv('VITE_SANITY_DATASET'),
  apiVersion: readEnv('VITE_SANITY_API_VERSION') ?? '2025-02-19',
  useCdn: true,
  ...(process.env.SANITY_API_TOKEN ? { token: process.env.SANITY_API_TOKEN } : {}),
})
