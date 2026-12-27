import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../proxy-server/package.json', import.meta.url));
const puppeteer = require('puppeteer');

const root = fileURLToPath(new URL('..', import.meta.url));
const outputDir = path.join(root, 'public/resources/carrefour/redux');
const outputFile = path.join(outputDir, 'products.json');
const appUrl = process.env.CESTA_ADMIN_URL || 'http://localhost:5173';
const waitMs = Number(process.env.CESTA_JSON_WAIT_MS || 180000);
const macChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const assertAppIsRunning = async () => {
  try {
    const response = await fetch(appUrl, { method: 'GET' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
  } catch (error) {
    throw new Error(
      `Admin app is not reachable at ${appUrl}. Start it with yarn dev, then run yarn json:carrefour.`
    );
  }
};

const readCarrefourFromRedux = async page => {
  await page.waitForFunction(
    () => {
      const store = window.__CESTA_STORE__;
      const products = store?.getState?.()?.products?.carrefour?.product;
      return Array.isArray(products) && products.length > 0;
    },
    { timeout: waitMs }
  );

  return page.evaluate(() => {
    const carrefour = window.__CESTA_STORE__.getState().products.carrefour;
    return {
      date: new Date().toISOString(),
      seller: 'carrefour',
      categories: carrefour.category || [],
      products: carrefour.product || [],
    };
  });
};

const main = async () => {
  await assertAppIsRunning();

  const launchOptions = {
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  };

  if (existsSync(macChromePath)) {
    launchOptions.executablePath = macChromePath;
  }

  const browser = await puppeteer.launch(launchOptions);

  try {
    const page = await browser.newPage();
    await page.goto(appUrl, { waitUntil: 'domcontentloaded', timeout: waitMs });
    const data = await readCarrefourFromRedux(page);

    if (!data.products.length) {
      throw new Error('Redux store has no Carrefour products.');
    }

    await mkdir(outputDir, { recursive: true });
    await writeFile(outputFile, `${JSON.stringify(data, null, 2)}\n`, 'utf8');

    console.log(
      `Wrote ${data.products.length} Carrefour products and ${data.categories.length} categories to ${path.relative(root, outputFile)}`
    );
  } finally {
    await browser.close();
  }
};

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
