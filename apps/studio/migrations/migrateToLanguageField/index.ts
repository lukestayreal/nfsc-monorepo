// Moves the language id of internationalized array items from `_key` to
// `language` (sanity-plugin-internationalized-array v5+ / document-i18n v6+).
// Run: sanity migration run migrateToLanguageField --dataset <name> [--no-dry-run]
import { migrateToLanguageField } from 'sanity-plugin-internationalized-array/migrations'

export default migrateToLanguageField(['category', 'translation.metadata'])
