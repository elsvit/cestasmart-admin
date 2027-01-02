import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, Plugin } from 'vite'
import svgr from 'vite-plugin-svgr'

const root = fileURLToPath(new URL('.', import.meta.url))

const normalizeGenericProductFileKey = (value: string) =>
  value
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/\.json$/i, '')
    .replace(/[\s_]+/g, '')

const genericProductRequestWriter = (): Plugin => ({
  name: 'generic-product-request-writer',
  configureServer(server) {
    server.middlewares.use('/__cestasmart/generic-product-results', (req, res, next) => {
      if (req.method !== 'GET') {
        next()
        return
      }

      try {
        const dir = path.resolve(root, 'public/resources/products/result')
        const files = fs.existsSync(dir)
          ? fs.readdirSync(dir).filter(name => name.endsWith('.json'))
          : []
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: true, files }))
      } catch (error) {
        res.statusCode = 500
        res.end(error instanceof Error ? error.message : String(error))
      }
    })

    server.middlewares.use('/__cestasmart/generic-product-result', (req, res, next) => {
      if (req.method !== 'GET') {
        next()
        return
      }

      try {
        const requestUrl = new URL(req.url || '', 'http://localhost')
        const productName = String(requestUrl.searchParams.get('name') || '').trim()
        if (!productName) {
          res.statusCode = 400
          res.end('Missing product name')
          return
        }

        const dir = path.resolve(root, 'public/resources/products/result')
        const wantedKey = normalizeGenericProductFileKey(productName)
        const preferredName = `${productName.normalize('NFC').replace(/[\\/:*?"<>|]/g, '-')}.json`
        const files = fs.existsSync(dir) ? fs.readdirSync(dir) : []
        const fileName =
          files.find(name => name.normalize('NFC') === preferredName) ||
          files.find(
            name =>
              name.endsWith('.json') &&
              normalizeGenericProductFileKey(name) === wantedKey,
          )

        if (!fileName) {
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false }))
          return
        }

        const text = fs.readFileSync(path.join(dir, fileName), 'utf8')
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: true, fileName, data: JSON.parse(text) }))
      } catch (error) {
        res.statusCode = 500
        res.end(error instanceof Error ? error.message : String(error))
      }
    })

    server.middlewares.use('/__cestasmart/generic-products', (req, res, next) => {
      if (req.method !== 'POST') {
        next()
        return
      }

      const chunks: Buffer[] = []
      req.on('data', chunk => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      })
      req.on('end', () => {
        try {
          const data = JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown
          if (
            !Array.isArray(data) ||
            data.some(
              category =>
                !category ||
                typeof category !== 'object' ||
                !Array.isArray((category as { categoryProducts?: unknown }).categoryProducts),
            )
          ) {
            res.statusCode = 400
            res.end('Expected an array of categories with categoryProducts')
            return
          }

          const filePath = path.resolve(root, 'public/resources/products/generic_products.json')
          fs.mkdirSync(path.dirname(filePath), { recursive: true })
          fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`)
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true, fileName: 'generic_products.json' }))
        } catch (error) {
          res.statusCode = 500
          res.end(error instanceof Error ? error.message : String(error))
        }
      })
    })

    server.middlewares.use('/__cestasmart/generic-product-request', (req, res, next) => {
      if (req.method !== 'POST') {
        next()
        return
      }

      const chunks: Buffer[] = []
      req.on('data', chunk => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      })
      req.on('end', () => {
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
            fileName?: string
            data?: unknown
          }
          const fileName = String(body.fileName || '')
          if (!fileName || fileName !== path.basename(fileName) || !fileName.endsWith('.json')) {
            res.statusCode = 400
            res.end('Invalid file name')
            return
          }

          const dir = path.resolve(root, 'public/resources/products/request')
          fs.mkdirSync(dir, { recursive: true })
          fs.writeFileSync(path.join(dir, fileName), `${JSON.stringify(body.data ?? {}, null, 2)}\n`)
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true, fileName }))
        } catch (error) {
          res.statusCode = 500
          res.end(error instanceof Error ? error.message : String(error))
        }
      })
    })
  },
})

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
    genericProductRequestWriter(),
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
