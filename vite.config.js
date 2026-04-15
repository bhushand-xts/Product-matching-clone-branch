import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const normalizeBaseUrl = (value) => (value?.trim() || '').replace(/\/+$/, '')

const getProxyTarget = (env) => {
  const rawBaseUrl = normalizeBaseUrl(env.VITE_S3_JSON_BASE_URL || env.VITE_S3_BASE_URL)

  if (!rawBaseUrl) {
    return undefined
  }

  try {
    return new URL(rawBaseUrl).origin
  } catch {
    return undefined
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = getProxyTarget(env)

  return {
    plugins: [react()],
    server: {
      proxy: proxyTarget
        ? {
            '/s3-proxy': {
              target: proxyTarget,
              changeOrigin: true,
              rewrite: (path) => path.replace(/^\/s3-proxy/, ''),
            },
          }
        : undefined,
    },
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
  }
})
