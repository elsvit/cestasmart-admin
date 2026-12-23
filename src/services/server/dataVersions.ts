import { CHECK_VERSIONS_MIN_INTERVAL } from '~/constants/config';
import { cestaSmartDB } from '~/services/indexDB';
import { apiGetNow } from '~/services/server/http';

export type SellerCatalogVersions = {
  categories: string;
  products: string;
  categoryProducts: string;
};

export type DataVersions = {
  dishes: {
    dishes: string;
    dishProducts: string;
  };
  genericProducts: {
    categories: string;
    products: string;
    categoryProducts: string;
    productMatching: string;
  };
  sellersData: {
    mercadona: SellerCatalogVersions;
    carrefour: SellerCatalogVersions;
  };
};

const STORAGE_KEY = 'data_versions';
const VERSION_PATHS = [
  'dishes.dishes',
  'dishes.dishProducts',
  'genericProducts.categories',
  'genericProducts.products',
  'genericProducts.categoryProducts',
  'genericProducts.productMatching',
  'sellersData.mercadona.categories',
  'sellersData.mercadona.products',
  'sellersData.mercadona.categoryProducts',
  'sellersData.carrefour.categories',
  'sellersData.carrefour.products',
  'sellersData.carrefour.categoryProducts',
] as const;

type StoredVersions = {
  key: string;
  versions: DataVersions;
  lastUpdated: number;
  lastChecked?: number;
};

let sessionPromise: Promise<DataVersions | null> | null = null;
let remoteVersions: DataVersions | null = null;
let localVersions: DataVersions | null = null;

export function resetCatalogVersions(): void {
  sessionPromise = null;
  remoteVersions = null;
  localVersions = null;
}

export function loadCatalogVersions(): Promise<DataVersions | null> {
  if (!sessionPromise) {
    sessionPromise = readVersions();
  }
  return sessionPromise;
}

export function catalogVersionChanged(path: string, hasLocalData: boolean): boolean {
  if (!hasLocalData) {
    return true;
  }

  if (!remoteVersions) {
    return true;
  }

  const remote = versionAt(remoteVersions, path);
  const local = localVersions ? versionAt(localVersions, path) : '';
  return !remote || remote !== local;
}

export async function rememberCatalogVersions(paths: string[]): Promise<void> {
  if (!remoteVersions || paths.length === 0) {
    return;
  }

  const stored = await readStoredVersions();
  const next: DataVersions = localVersions
    ? structuredClone(localVersions)
    : emptyVersions();

  for (const path of paths) {
    const remote = versionAt(remoteVersions, path);
    if (remote) {
      setVersionAt(next, path, remote);
    }
  }

  localVersions = next;
  await writeStoredVersions({
    versions: next,
    lastUpdated: Date.now(),
    lastChecked: stored?.lastChecked,
  });
}

async function readVersions(): Promise<DataVersions | null> {
  const stored = await readStoredVersions();
  localVersions = stored?.versions || null;

  if (versionsAreFresh(stored)) {
    remoteVersions = stored?.versions || null;
    return remoteVersions;
  }

  try {
    remoteVersions = await apiGetNow<DataVersions>('/api/data-versions', 8000);
    await writeStoredVersions({
      versions: stored?.versions || localVersions || emptyVersions(),
      lastUpdated: stored?.lastUpdated || Date.now(),
      lastChecked: Date.now(),
    });
  } catch (error) {
    console.warn('Catalog versions are unavailable. Downloading catalogs.', error);
    remoteVersions = null;
  }

  return remoteVersions;
}

function versionsAreFresh(stored: StoredVersions | null): boolean {
  if (!stored?.versions || !stored.lastChecked || !hasStoredVersions(stored.versions)) {
    return false;
  }

  const intervalMs = CHECK_VERSIONS_MIN_INTERVAL * 60 * 60 * 1000;
  return Date.now() - stored.lastChecked < intervalMs;
}

function hasStoredVersions(versions: DataVersions): boolean {
  return VERSION_PATHS.some(path => Boolean(versionAt(versions, path)));
}

async function readStoredVersions(): Promise<StoredVersions | null> {
  try {
    return (await cestaSmartDB.get<StoredVersions>('metadata', STORAGE_KEY)) || null;
  } catch (error) {
    console.error('Failed to read local catalog versions:', error);
    return null;
  }
}

async function writeStoredVersions({
  versions,
  lastUpdated,
  lastChecked,
}: {
  versions: DataVersions;
  lastUpdated: number;
  lastChecked?: number;
}): Promise<void> {
  try {
    await cestaSmartDB.put('metadata', {
      key: STORAGE_KEY,
      versions,
      lastUpdated,
      lastChecked,
    } satisfies StoredVersions);
  } catch (error) {
    console.error('Failed to save local catalog versions:', error);
  }
}

function versionAt(versions: DataVersions, path: string): string {
  const value = path.split('.').reduce<unknown>((current, key) => {
    if (!current || typeof current !== 'object') {
      return '';
    }
    return (current as Record<string, unknown>)[key];
  }, versions);

  return typeof value === 'string' ? value : '';
}

function setVersionAt(versions: DataVersions, path: string, version: string): void {
  const keys = path.split('.');
  let current: Record<string, unknown> = versions as unknown as Record<string, unknown>;

  for (let index = 0; index < keys.length - 1; index += 1) {
    const next = current[keys[index]];
    if (!next || typeof next !== 'object') {
      return;
    }
    current = next as Record<string, unknown>;
  }

  current[keys[keys.length - 1]] = version;
}

function emptyVersions(): DataVersions {
  const seller = { categories: '', products: '', categoryProducts: '' };
  return {
    dishes: { dishes: '', dishProducts: '' },
    genericProducts: {
      categories: '',
      products: '',
      categoryProducts: '',
      productMatching: '',
    },
    sellersData: {
      mercadona: { ...seller },
      carrefour: { ...seller },
    },
  };
}
