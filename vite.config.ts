/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { savePeople } from './tools/savePeoplePlugin.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), savePeople(__dirname)],
  build: {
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
})
