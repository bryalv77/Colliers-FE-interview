import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

// The architecture rules from AGENTS.md, enforced by the linter.
const noMocks = {
  group: ['**/mocks/**'],
  message: 'App code never imports the mock API. Define own types in features/<name>/types.ts.',
}
const noFeatureInternals = {
  group: ['**/features/*/*'],
  message: 'Import a feature only through its index.ts.',
}
const noFeatures = {
  group: ['**/features/**'],
  message: 'shared/ must not depend on features.',
}

// The parts of the ui-standards skill that a linter can check.
const ICON_CHARACTERS = '/[\\u2190-\\u21FF\\u25A0-\\u27BF\\u2B00-\\u2BFF]|\\p{Extended_Pictographic}/u'
const iconMessage = 'Use shared/ui/Icon, not text characters (UI-5).'
const uiStandards = [
  { selector: `JSXText[value=${ICON_CHARACTERS}]`, message: iconMessage },
  { selector: `Literal[value=${ICON_CHARACTERS}]`, message: iconMessage },
]
const sharedOnly = [
  {
    selector: 'JSXOpeningElement[name.name="table"]',
    message: 'Use shared/ui/DataTable: it has pagination and readable columns (UI-1, UI-2).',
  },
  {
    selector: 'JSXOpeningElement[name.name="dialog"]',
    message: 'Use shared/ui/ConfirmDialog (UI-3).',
  },
]

export default defineConfig([
  globalIgnores(['dist', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/mocks/**', 'src/test/**', 'src/main.tsx', '**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [noMocks, noFeatureInternals] }],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [noMocks, noFeatures] }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/features/*/api/**', 'src/mocks/**'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'Only features/<name>/api/ may call fetch.' },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/mocks/**', '**/*.test.{ts,tsx}'],
    rules: {
      'no-alert': 'error',
      complexity: ['error', 15],
      'max-depth': ['error', 3],
      'no-restricted-syntax': ['error', ...uiStandards, ...sharedOnly],
    },
  },
  {
    files: ['src/shared/ui/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', ...uiStandards],
    },
  },
])
