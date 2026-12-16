import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  // Keep the blog's assets and Cloudflare redirects out of the story build.
  publicDir: false,
  resolve: { alias: { '~': fileURLToPath(new URL('../src', import.meta.url)) } },
})
