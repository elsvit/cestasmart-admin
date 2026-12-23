/**
 * Utility functions for handling image URLs and cache-busting
 */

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
