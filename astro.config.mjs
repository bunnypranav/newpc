import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://winfirst.vercel.app',
  trailingSlash: 'never',
  build: { format: 'file' },
  devToolbar: { enabled: false },
})
