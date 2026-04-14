import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
      include: ['src/services/**', 'src/store/**', 'src/utils/**', 'src/components/**', 'src/features/**'],
      exclude: ['src/test/**', 'src/main.jsx', 'src/App.jsx', 'src/store/index.js', 'src/features/player/**', 'src/features/auth/**', 'src/pages/**'],
    },
  },
})
