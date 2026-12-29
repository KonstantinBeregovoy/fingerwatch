import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist', '.wrangler']),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    // TypeScript checks undefined names itself.
    files: ['src/**/*.ts'],
    rules: { 'no-undef': 'off' },
  },
  prettier,
]);
