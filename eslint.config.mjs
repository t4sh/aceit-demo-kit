import js from '@eslint/js';
import globals from 'globals';

export default [
  // ── Global ignores ─────────────────────────────────────────
  {
    ignores: [
      'out/',
      'out-standalone/',
      'out-spa/',
      '_dev/',
      'node_modules/',
      '.cache/',
      '.eleventy-cache/',
      'scripts/',          // build scripts — node context, separate concerns
    ],
  },

  // ── Browser JS (src/assets/js/*) ───────────────────────────
  {
    files: ['src/assets/js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'script',      // vanilla JS, no import/export
      globals: {
        ...globals.browser,
        AtariKit: 'readonly',    // global namespace (window.AtariKit.*)
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-var': 'warn',           // codebase uses var extensively — warn, don't block
      'prefer-const': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'eqeqeq': ['error', 'always'],
      'curly': ['warn', 'multi-line'],
    },
  },

  // ── 11ty config (CommonJS) ──────────────────────────────────
  {
    files: ['.eleventy.js'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-console': 'off',
    },
  },

  // ── Node build scripts (ESM) ──────────────────────────────
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-console': 'off',
    },
  },
];
