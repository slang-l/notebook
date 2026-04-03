const pluginVue = require('eslint-plugin-vue')
const vueTsEslintConfig = require('@vue/eslint-config-typescript')

module.exports = [
  {
    name: 'notion-like/ignores',
    ignores: ['**/dist/**', '**/node_modules/**', '**/.turbo/**'],
  },
  ...pluginVue.configs['flat/recommended'],
  ...vueTsEslintConfig(),
  {
    name: 'notion-like/custom-rules',
    rules: {
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
]
