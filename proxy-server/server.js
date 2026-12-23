const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = 3003;

// Enable CORS for all routes
app.use(cors());

// Add logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Proxy middleware for Mercadona API
app.use(
  '/',
  createProxyMiddleware({
    target: 'https://tienda.mercadona.es',
    changeOrigin: true,
    onProxyReq: function (proxyReq, req, res) {
      console.log('=== PROXY REQUEST ===');
      console.log('Original URL:', req.url);
      console.log('Proxying to:', proxyReq.path);
      console.log('Target:', 'https://tienda.mercadona.es');

      // Add necessary headers for Mercadona API
      proxyReq.setHeader(
        'User-Agent',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      );
      proxyReq.setHeader('Accept', 'application/json, text/plain, */*');
      proxyReq.setHeader('Accept-Language', 'en-US,en;q=0.9');
      proxyReq.setHeader('Referer', 'https://tienda.mercadona.es/');
      proxyReq.setHeader('Origin', 'https://tienda.mercadona.es');
    },
    onProxyRes: function (proxyRes, req, res) {
      console.log('=== PROXY RESPONSE ===');
      console.log('Status:', proxyRes.statusCode);
      console.log('Content-Type:', proxyRes.headers['content-type']);
    },
    onError: function (err, req, res) {
      console.error('=== PROXY ERROR ===');
      console.error('Error:', err);
      if (!res.headersSent) {
        res.writeHead(500, {
          'Content-Type': 'text/plain',
        });
        res.end('Proxy error: ' + err.message);
      }
    },
  })
);

app.listen(PORT, () => {
  console.log(`🚀 Proxy server running on http://localhost:${PORT}`);
  console.log(`📡 Proxying requests to https://tienda.mercadona.es`);
  console.log(
    `🔗 Example: http://localhost:${PORT}/api/categories/166/?lang=es&wh=alc1`
  );
});
