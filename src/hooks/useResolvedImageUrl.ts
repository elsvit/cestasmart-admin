import { useEffect, useState } from 'react';

import { serverService } from '~/services/server';
import { needsImageUrlResolution } from '~/utils/imageUtils';

const accessUrlCache = new Map<string, { url: string; expiresAt: number }>();
const RESOLVE_ATTEMPTS = 3;

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function resolveDisplayImageUrl(imageUrl?: string | null): Promise<string> {
  if (!imageUrl) {
    return '';
  }

  if (!needsImageUrlResolution(imageUrl)) {
    return imageUrl;
  }

  const cacheKey = imageUrl.split('?')[0];
  const cached = accessUrlCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.url;
  }

  let lastError: unknown;
  for (let attempt = 1; attempt <= RESOLVE_ATTEMPTS; attempt += 1) {
    try {
      const resolvedUrl = await serverService.getImageAccessUrl(imageUrl);
      accessUrlCache.set(cacheKey, {
        url: resolvedUrl,
        expiresAt: Date.now() + 10 * 60 * 1000,
      });
      return resolvedUrl;
    } catch (error) {
      lastError = error;
      if (attempt < RESOLVE_ATTEMPTS) {
        await wait(400 * attempt);
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Failed to resolve image URL');
}

export function useResolvedImageUrl(imageUrl?: string | null): string {
  const [resolvedUrl, setResolvedUrl] = useState(() =>
    needsImageUrlResolution(imageUrl) ? '' : imageUrl || ''
  );

  useEffect(() => {
    let cancelled = false;

    if (!imageUrl) {
      setResolvedUrl('');
      return;
    }

    if (!needsImageUrlResolution(imageUrl)) {
      setResolvedUrl(imageUrl);
      return;
    }

    setResolvedUrl('');
    resolveDisplayImageUrl(imageUrl)
      .then(url => {
        if (!cancelled) {
          setResolvedUrl(url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedUrl('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return resolvedUrl;
}
