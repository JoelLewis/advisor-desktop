/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Split framework code into its own chunk so it stays cached across app deploys.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    include: ['src/**/__tests__/**/*.test.{ts,tsx}'],
    // Half the cores, not Vitest's default of all-but-one. Every file pays ~1s of CPU for jsdom
    // plus the mock book's import before a test runs, so the suite is CPU-bound, and this repo is
    // routinely tested from several worktrees at once: two suites at seven workers each put 14
    // workers on 8 cores, and the long UI flows (SingleTradeView's ~25 interactions) then cross
    // the 5s test timeout. On an idle machine this costs a few seconds of wall time; under that
    // contention it is the difference between green and 1–5 timeouts.
    maxWorkers: '50%',
    coverage: {
      exclude: ['src/mocks/**', 'src/types/**', 'src/test/**'],
    },
  },
})
