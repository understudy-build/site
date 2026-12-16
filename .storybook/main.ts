import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/react-vite'

const viteConfigPath = fileURLToPath(new URL('./vite.config.ts', import.meta.url))

export default {
  stories: ['../stories/**/*.stories.tsx'],
  framework: { name: '@storybook/react-vite', options: { builder: { viteConfigPath } } },
  typescript: { reactDocgen: false },
} satisfies StorybookConfig
