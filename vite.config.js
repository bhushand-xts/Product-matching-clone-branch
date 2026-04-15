import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    env: {
      VITE_S3_BASE_URL: '',
      VITE_S3_JSON_BASE_URL: '',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
      include: ['src/services/**', 'src/store/**', 'src/utils/**'],
      exclude: ['src/test/**', 'src/main.jsx', 'src/App.jsx', 'src/store/index.js'],
    },
  },
})
