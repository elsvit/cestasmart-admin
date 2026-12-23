// false talks to the Hetzner server directly and skips the Cloudflare proxy on cestasmart.com
export const hasCloudflare = false;

const HETZNER_ORIGIN = 'http://65.109.136.166:3001';

// In development the browser calls the Vite dev server. Vite forwards /api to the local Hetzner proxy.
export const CESTASMART_API_ORIGIN =
  process.env.NODE_ENV === 'development'
    ? ''
    : hasCloudflare
      ? 'https://cestasmart.com'
      : HETZNER_ORIGIN;

// Use local proxy server for development
export const BASE_URL =
  process.env.NODE_ENV === 'development' ? 'http://localhost:3003' : 'https://tienda.mercadona.es';
export const API_PATH = '/api'; // Keep the /api/ prefix for Mercadona

export const DISH_IMAGES_BUCKET = 'dish-images'; // dish-images
export const GENERIC_PRODUCT_IMAGES_BUCKET = 'generic-product-images';

// Recheck /api/data-versions only when catalog data is needed and the last download is older than this.
export const CHECK_VERSIONS_MIN_INTERVAL = 1; // hours
