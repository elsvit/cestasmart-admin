const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const { registerAiRoutes } = require('./ai-routes');

const app = express();
const PORT = 3004;
const HETZNER_ORIGIN = 'http://65.109.136.166:3001';

app.use(cors());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.use('/api/ai', express.json({ limit: '2mb' }));
registerAiRoutes(app);

// The browser talks to localhost. This process forwards /api to the Hetzner machine.
app.use(
  '/',
  createProxyMiddleware({
    target: HETZNER_ORIGIN,
    changeOrigin: true,
    onProxyReq: function (proxyReq, req) {
      console.log('Proxying to:', `${HETZNER_ORIGIN}${req.url}`);
      proxyReq.removeHeader('origin');
      proxyReq.removeHeader('referer');
    },
    onProxyRes: function (proxyRes) {
      console.log('Status:', proxyRes.statusCode);
    },
    onError: function (err, req, res) {
      console.error('Hetzner proxy error:', err.message);
      if (!res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
        res.end('Hetzner proxy error: ' + err.message);
      }
    },
  })
);

app.listen(PORT, () => {
  console.log(`Hetzner proxy running on http://localhost:${PORT}`);
  console.log(`Forwarding to ${HETZNER_ORIGIN}`);
});
