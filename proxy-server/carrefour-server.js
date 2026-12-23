const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const CarrefourBrowserScraper = require('./browser-scraper');

const app = express();
const PORT = 3002;

// Enable CORS for all routes
app.use(cors());

// Add logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// NEW: Browser scraper endpoint
app.get('/scrape', async (req, res) => {
  try {
    console.log('🚀 Starting browser scraper via API...');
    const scraper = new CarrefourBrowserScraper();
    const data = await scraper.scrapeAllProducts();

    res.json({
      success: true,
      message: 'Scraping completed successfully',
      data: {
        categories: data.categories.length,
        products: data.products.length,
        scrapedAt: data.scrapedAt,
      },
    });
  } catch (error) {
    console.error('❌ Scraping failed:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// NEW: Get latest scraped data
app.get('/data/latest', async (req, res) => {
  try {
    const fs = require('fs').promises;
    const path = require('path');
    const dataPath = path.join(__dirname, 'data', 'carrefour-data-latest.json');

    const data = await fs.readFile(dataPath, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    res.status(404).json({
      success: false,
      error: 'No scraped data found. Run /scrape first.',
    });
  }
});

// Add proxy endpoint for iframe content
app.get('/proxy', async (req, res) => {
  const targetUrl = req.query.url;

  console.log('🔍 Proxy request for URL:', targetUrl);

  if (!targetUrl) {
    console.log('❌ No URL provided');
    return res.status(400).json({ error: 'URL parameter is required' });
  }

  try {
    console.log(' Fetching:', targetUrl);

    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        Referer: 'https://www.carrefour.es/',
        Origin: 'https://www.carrefour.es',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'same-origin',
        'Upgrade-Insecure-Requests': '1',
      },
      timeout: 10000, // 10 second timeout
    });

    console.log(' Response status:', response.status);
    console.log('📊 Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      console.log('❌ Response not ok:', response.status, response.statusText);
      return res.status(response.status).json({
        error: `HTTP ${response.status}: ${response.statusText}`,
        url: targetUrl,
      });
    }

    const contentType = response.headers.get('content-type');
    console.log('📄 Content-Type:', contentType);

    res.setHeader('Content-Type', contentType);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Stream the response
    response.body.pipe(res);

    console.log('✅ Successfully proxied request');
  } catch (error) {
    console.error('❌ Proxy error:', error.message);
    console.error('❌ Error stack:', error.stack);

    res.status(500).json({
      error: 'Failed to proxy request',
      details: error.message,
      url: targetUrl,
    });
  }
});

// Alternative: Use the existing proxy middleware for iframe content
app.get('/iframe-proxy/*', (req, res) => {
  // Remove the /iframe-proxy prefix and proxy the rest
  const targetPath = req.path.replace('/iframe-proxy', '');
  const targetUrl = `https://www.carrefour.es${targetPath}`;

  console.log('🔍 Iframe proxy request for:', targetUrl);

  // Use the existing proxy middleware logic
  const proxyReq = {
    method: 'GET',
    url: targetPath,
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
      'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
      Referer: 'https://www.carrefour.es/',
      Origin: 'https://www.carrefour.es',
    },
  };

  // Forward the request using the existing proxy logic
  // This will use the same headers and configuration as your working proxy
});

// Proxy middleware for Carrefour API
app.use(
  '/',
  createProxyMiddleware({
    target: 'https://www.carrefour.es',
    changeOrigin: true,
    onProxyReq: function (proxyReq, req, res) {
      console.log('=== CARREFOUR PROXY REQUEST ===');
      console.log('Original URL:', req.url);
      console.log('Proxying to:', proxyReq.path);
      console.log('Target:', 'https://www.carrefour.es');

      // Add necessary headers for Carrefour API
      proxyReq.setHeader(
        'User-Agent',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      );
      proxyReq.setHeader(
        'Accept',
        'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8'
      );
      proxyReq.setHeader('Accept-Language', 'es-ES,es;q=0.9,en;q=0.8');
      proxyReq.setHeader('Accept-Encoding', 'gzip, deflate, br');
      proxyReq.setHeader('Cache-Control', 'no-cache');
      proxyReq.setHeader('Pragma', 'no-cache');
      proxyReq.setHeader('Sec-Ch-Ua', '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"');
      proxyReq.setHeader('Sec-Ch-Ua-Mobile', '?0');
      proxyReq.setHeader('Sec-Ch-Ua-Platform', '"Windows"');
      proxyReq.setHeader('Sec-Fetch-Dest', 'document');
      proxyReq.setHeader('Sec-Fetch-Mode', 'navigate');
      proxyReq.setHeader('Sec-Fetch-Site', 'none');
      proxyReq.setHeader('Sec-Fetch-User', '?1');
      proxyReq.setHeader('Upgrade-Insecure-Requests', '1');
      proxyReq.setHeader('Referer', 'https://www.carrefour.es/');
      proxyReq.setHeader('Origin', 'https://www.carrefour.es');
      proxyReq.setHeader('DNT', '1');
    },
    onProxyRes: function (proxyRes, req, res) {
      console.log('=== CARREFOUR PROXY RESPONSE ===');
      console.log('Status:', proxyRes.statusCode);
      console.log('Content-Type:', proxyRes.headers['content-type']);
    },
    onError: function (err, req, res) {
      console.error('=== CARREFOUR PROXY ERROR ===');
      console.error('Error:', err);
      if (!res.headersSent) {
        res.writeHead(500, {
          'Content-Type': 'text/plain',
        });
        res.end('Carrefour proxy error: ' + err.message);
      }
    },
  })
);

app.listen(PORT, () => {
  console.log(`🚀 Carrefour proxy server running on http://localhost:${PORT}`);
  console.log(`📡 Proxying requests to https://www.carrefour.es`);
  console.log(`🔗 Example: http://localhost:${PORT}/supermercado/la-despensa/cat20001/c`);
  console.log(`🧪 Scraper endpoint: http://localhost:${PORT}/scrape`);
  console.log(`📊 Data endpoint: http://localhost:${PORT}/data/latest`);
});
