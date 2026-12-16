import { defineConfig } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const baseURL = 'http://127.0.0.1:6010'
export default defineConfig({
  testDir: '../stories',
  testMatch: '**/*.spec.ts',
  use: { baseURL, reducedMotion: 'reduce', trace: 'retain-on-failure' },
  webServer: {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    command:
      'pnpm build-storybook && pnpm exec vite preview --outDir storybook-static --host 127.0.0.1 --port 6010 --strictPort',
    url: baseURL + '/index.json',
    env: { STORYBOOK_DISABLE_TELEMETRY: '1' },
    timeout: 120_000,
  },
})
