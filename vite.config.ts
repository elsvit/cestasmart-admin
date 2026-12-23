import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [
    svgr({
      include: '**/*.svg',
      svgrOptions: {
        exportType: 'named',
        namedExport: 'ReactComponent',
      },
    }),
    react(),
  ],
  resolve: {
    alias: {
      '~': path.resolve(root, 'src'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        loadPaths: [root],
        silenceDeprecations: ['import'],
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3004',
        changeOrigin: true,
      },
    },
  },
})
