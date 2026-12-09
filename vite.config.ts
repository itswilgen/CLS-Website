/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { savePeople } from './tools/savePeoplePlugin.ts'
import { previewHeaders, seo } from './tools/seoPlugin.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // SITE_URL (no VITE_ prefix: only the build reads it) is the live address, set at launch.
  plugins: [react(), tailwindcss(), savePeople(import.meta.dirname), seo(loadEnv(mode, import.meta.dirname, '').SITE_URL), previewHeaders(import.meta.dirname)],
  build: {
    // Fonts are never inlined as data: links, so the security policy can keep font-src to 'self'.
    assetsInlineLimit: (file: string) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined),
    // The Three.js chunk is large on purpose and lazy-loaded. Budgets live in docs/DESIGN.md.
    chunkSizeWarningLimit: 1000,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // jsdom set-up is slow when the machine is busy; 5 s caused random timeouts
    testTimeout: 15000,
  },
}))
