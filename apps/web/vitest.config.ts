import { defineConfig } from 'vitest/config'

// Unit tests only need plain module resolution; skip the Start/Nitro plugins.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globalSetup: ['./vitest.global-setup.ts'],
    env: {
      VITE_SANITY_PROJECT_ID: 'test-project',
      VITE_SANITY_DATASET: 'test',
      VITE_SANITY_API_VERSION: '2025-02-19',
      VITE_SITE_URL: 'https://www.example.test',
    },
  },
})
