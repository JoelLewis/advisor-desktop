import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import { reactRefresh } from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist'] },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      // Includes the React Compiler rules (react-hooks v6+). The app does not run the compiler;
      // the rules are kept on as correctness checks, with per-line disables where a pattern is deliberate.
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: { 'react-refresh': reactRefresh.plugin },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
      // Only says "the compiler will skip this component" (TanStack Table's useReactTable).
      // Nothing to act on without the compiler.
      'react-hooks/incompatible-library': 'off',
    },
  },
  {
    // The route table: React.lazy() page components declared next to the router config.
    // It is not a component module, so Fast Refresh boundaries do not apply.
    files: ['src/app/routes.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // Tests exercise idioms like cn('base', false && 'hidden') on purpose.
    files: ['src/**/__tests__/**'],
    rules: { 'no-constant-binary-expression': 'off' },
  },
)
