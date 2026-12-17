// @ts-check
const eslint = require('@eslint/js');
const json = require('@eslint/json').default;
const { defineConfig, globalIgnores } = require('eslint/config');
const angular = require('angular-eslint');
const tseslint = require('typescript-eslint');

module.exports = defineConfig([
  globalIgnores(['node_modules/', 'dist/', '.angular/', 'coverage/', 'package-lock.json']),
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['src/app/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },
  {
    files: ['**/*.json'],
    ignores: ['tsconfig*.json'],
    plugins: { json },
    language: 'json/json',
    extends: ['json/recommended'],
  },
  {
    // TypeScript's own config files may contain comments.
    files: ['tsconfig*.json'],
    plugins: { json },
    language: 'json/jsonc',
    extends: ['json/recommended'],
  },
]);
