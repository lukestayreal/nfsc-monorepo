import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig, loadEnv } from 'vite'

const REQUIRED_PUBLIC_ENV = ['VITE_SANITY_PROJECT_ID', 'VITE_SANITY_DATASET']

export default defineConfig(({ command, mode }) => {
  // VITE_* values are inlined at build time; a missing one would silently
  // ship `undefined` in image URLs, so fail the build instead.
  if (command === 'build') {
    const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env }
    const missing = REQUIRED_PUBLIC_ENV.filter((k) => !env[k])
    if (missing.length) {
      throw new Error(
        `Missing required env var(s) for build: ${missing.join(', ')}. Set them (see apps/web/.env.example).`,
      )
    }
  }
  return {
    resolve: { tsconfigPaths: true },
    plugins: [
      tanstackStart({ router: { routeFileIgnorePattern: '\\.test\\.' } }),
      nitro(),
      viteReact(),
      tailwindcss(),
    ],
  }
})
