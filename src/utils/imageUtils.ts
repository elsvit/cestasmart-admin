/**
 * Utility functions for handling image URLs and cache-busting
 */

const STORAGE_KEY_MARKER = 'cestasmart/';

export function getStorageKeyFromImageUrl(imageUrl?: string | null): string | null {
  if (!imageUrl) {
    return null;
  }

  const clean = imageUrl.split('?')[0];
  const index = clean.indexOf(STORAGE_KEY_MARKER);
  if (index === -1) {
    return null;
  }

  return clean.slice(index);
}

export function needsImageUrlResolution(imageUrl?: string | null): boolean {
  if (!imageUrl || imageUrl.trim() === '') {
    return false;
  }

  if (imageUrl.startsWith('blob:') || imageUrl.startsWith('data:')) {
    return false;
  }

  // Bucket objects are private. Bare keys and signed Hetzner URLs both need a fresh read URL.
  return imageUrl.includes(STORAGE_KEY_MARKER);
}

export function displayImageSrc(resolvedUrl: string, originalUrl?: string | null): string {
  if (resolvedUrl) {
    return resolvedUrl;
  }

  if (!originalUrl || needsImageUrlResolution(originalUrl)) {
    return '';
  }

  // A bare storage key is not a browser URL. Only public http(s) images can be shown directly.
  if (!/^https?:\/\//i.test(originalUrl) && !originalUrl.startsWith('blob:') && !originalUrl.startsWith('data:')) {
    return '';
  }

  return originalUrl;
}

export function toStoredImagePath(imageUrl?: string | null): string {
  if (!imageUrl) {
    return '';
  }

  return getStorageKeyFromImageUrl(imageUrl) || imageUrl;
}

/**
 * Adds a cache-busting parameter to an image URL to force browser refresh
 * @param imageUrl - The original image URL
 * @param timestamp - Optional timestamp, defaults to current time
 * @returns The image URL with cache-busting parameter
 */
export function addCacheBustingToImageUrl(
  imageUrl: string | null | undefined,
  timestamp?: number
): string {
  if (!imageUrl || imageUrl.trim() === '') {
    return '';
  }

  try {
    const url = new URL(imageUrl);
    const cacheBuster = timestamp || Date.now();

    // Add cache-busting parameter
    url.searchParams.set('t', cacheBuster.toString());

    return url.toString();
  } catch {
    // If URL parsing fails, return original URL
    return imageUrl;
  }
}

/**
 * Checks if an image URL is from the Bucket
 * @param imageUrl - The image URL to check
 * @returns True if the URL is from the Bucket
 */
export function isBucketImageUrl(imageUrl: string): boolean {
  if (!imageUrl) return false;
  if (imageUrl.includes('cestasmart/')) return true;

  try {
    const url = new URL(imageUrl, 'http://localhost');
    return url.pathname.includes('/cestasmart/');
  } catch {
    return false;
  }
}

/**
 * Adds cache-busting to Bucket image URLs only
 * @param imageUrl - The image URL
 * @param timestamp - Optional timestamp, defaults to current time
 * @returns The image URL with cache-busting if it's from Server, otherwise the original URL
 */
export function addCacheBustingToBucketImage(
  imageUrl: string | null | undefined,
  timestamp?: number
): string {
  if (!imageUrl || imageUrl.trim() === '') {
    return '';
  }

  // Signed bucket URLs must keep their query string intact.
  if (isBucketImageUrl(imageUrl)) {
    if (imageUrl.includes('X-Amz-')) {
      return imageUrl;
    }

    return addCacheBustingToImageUrl(imageUrl, timestamp);
  }

  return imageUrl;
}
