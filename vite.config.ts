import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Served from https://v-asad.github.io/GAT/ in production.
export default defineConfig({
  base: process.env.NODE_ENV === 'production' ? '/GAT/' : '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
