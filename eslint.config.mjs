import { resolve } from 'node:path'

import { includeIgnoreFile } from '@eslint/compat'
import pluginJs from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default [
  includeIgnoreFile(resolve('.gitignore')),
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        project: ['./server/tsconfig.json', './client/tsconfig.json'],
      },
    },
  },
  pluginJs.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
]
