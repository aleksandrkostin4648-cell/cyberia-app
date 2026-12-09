import pluginImport from 'eslint-plugin-import';
import tseslint from 'typescript-eslint';

export default tseslint.config({
  files: ['**/*.{ts,tsx,js,jsx}'],
  ignores: [
    'node_modules',
    'dist',
    'coverage',
    'playwright-report',
    'test-results',
    'eslint.config.js',
    'dist/**',
  ],
  plugins: {
    import: pluginImport,
    '@typescript-eslint': tseslint.plugin,
  },
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    parser: tseslint.parser,
    globals: {
      window: 'readonly',
      document: 'readonly',
      console: 'readonly',
      localStorage: 'readonly',
      fetch: 'readonly',
      Promise: 'readonly',
      setTimeout: 'readonly',
      clearTimeout: 'readonly',
      HTMLElement: 'readonly',
      HTMLInputElement: 'readonly',
      Event: 'readonly',
      KeyboardEvent: 'readonly',
      MouseEvent: 'readonly',
      vi: 'readonly',
      describe: 'readonly',
      it: 'readonly',
      expect: 'readonly',
      beforeEach: 'readonly',
      afterEach: 'readonly',
      test: 'readonly',
    },
  },
  rules: {
    // TypeScript (non-typed rules only)
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-vars': [
      'warn',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],
    '@typescript-eslint/consistent-type-imports': 'error',

    // General
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-debugger': 'warn',
    'no-alert': 'error',
    'no-eval': 'error',
    eqeqeq: ['error', 'always', { null: 'ignore' }],
    curly: ['error', 'all'],
    'brace-style': ['error', '1tbs'],
    semi: ['error', 'always'],
    quotes: ['error', 'single', { avoidEscape: true }],
    'comma-dangle': ['error', 'always-multiline'],
    'object-curly-spacing': ['error', 'always'],
    'array-bracket-spacing': ['error', 'never'],
    'space-before-function-paren': [
      'error',
      { anonymous: 'always', named: 'never', asyncArrow: 'always' },
    ],
    'arrow-spacing': ['error', { before: true, after: true }],
    'no-trailing-spaces': 'error',
    'eol-last': 'error',

    // Best practices
    'prefer-const': 'error',
    'no-var': 'error',
    'prefer-arrow-callback': 'error',
    'prefer-template': 'error',
    'no-unused-expressions': 'error',
    'no-useless-return': 'error',

    // Imports
    'import/order': [
      'error',
      {
        groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
        'newlines-between': 'always',
        alphabetize: { order: 'asc' },
      },
    ],
  },
});
