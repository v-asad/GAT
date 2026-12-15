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
    exclude: ['e2e/**', 'node_modules/**'],
    coverage: {
      provider: 'v8',
      // Reward rules must stay fully covered.
      include: ['src/core/xp.ts'],
      thresholds: { lines: 100, functions: 100, branches: 100, statements: 100 },
    },
  },
})
