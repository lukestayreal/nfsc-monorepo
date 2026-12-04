// Marks this package as a Sanity project root and configures `sanity typegen generate`.
// schema.json is produced by `sanity schema extract` in apps/studio (see root `pnpm typegen`).
import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  typegen: {
    path: './src/queries/**/*.ts',
    schema: './schema.json',
    generates: './src/types.ts',
    // Result types are imported explicitly; skip the @sanity/client module augmentation.
    overloadClientMethods: false,
  },
})
