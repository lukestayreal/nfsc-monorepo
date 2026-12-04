import { defineConfig } from 'vitest/config'

// Unit tests only need plain module resolution; skip the Start/Nitro plugins.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { globalSetup: ['./vitest.global-setup.ts'] },
})
