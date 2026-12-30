import { EAllergen } from '~/types/IElement';
import { asStorageCondition } from '~/utils/storageConditions';
import { GenericProductAiEnrichment } from '~/services/server/ai';
import { IGenericProductCategory } from '~/types/IGenericProduct';
import { IProductsState } from '~/store/products/types';
import {
  FlattenedGenericProductCandidate,
  findSellerProduct,
} from '~/utils/genericProductCandidates';

export const GENERIC_PRODUCT_REQUEST_DIR = '/resources/products/request';
export const GENERIC_PRODUCT_RESULT_DIR = '/resources/products/result';

export interface GenericProductJsonMatch {
  seller: string;
  productId: string;
  productLink?: string;
  image?: string;
}

export interface GenericProductJsonResult extends GenericProductAiEnrichment {
  categoryId?: string;
  categoryName?: string;
  sizeFormat?: string;
  matchingProducts?: GenericProductJsonMatch[];
}

export const genericProductJsonFileName = (productName: string): string =>
  `${productName.trim().replace(/[\\/:*?"<>|]/g, '-')}.json`;

export const genericProductResultJsonFileName = (productName: string): string =>
  genericProductJsonFileName(productName);

const matchingSellerProducts = (
  candidate: FlattenedGenericProductCandidate,
  productsState: IProductsState,
) =>
  (candidate.matchingProducts || [])
    .map(match => {
      const sellerProduct = findSellerProduct(productsState, match.seller, match.productId);
      return sellerProduct
        ? { match, sellerProduct }
        : { match, sellerProduct: undefined };
    });

export const buildGenericProductRequestJson = (
  candidate: FlattenedGenericProductCandidate,
  category: IGenericProductCategory | undefined,
  productsState: IProductsState,
) => {
  const matches = matchingSellerProducts(candidate, productsState);
  const description = matches
    .map(({ sellerProduct }) => String(sellerProduct?.description || '').trim())
    .find(Boolean);
  const sizeFormat =
    matches.map(({ sellerProduct }) => sellerProduct?.sizeFormat).find(Boolean) ||
    matches.map(({ match }) => match.sizeFormat).find(Boolean) ||
    candidate.sizeFormat;

  return {
    categoryId: category?.id || '',
    categoryName: candidate.categoryName,
    name: candidate.name,
    ...(description ? { description } : {}),
    sizeFormat,
    matchingProducts: (candidate.matchingProducts || []).map(match => {
      const sellerProduct = findSellerProduct(productsState, match.seller, match.productId);
      const productLink = String(match.productLink || sellerProduct?.productLink || '').trim();
      const image = String(
        match.image || sellerProduct?.image || sellerProduct?.thumbnail || '',
      ).trim();
      return {
        seller: String(match.seller).toLowerCase(),
        productId: String(match.productId),
        ...(productLink ? { productLink } : {}),
        ...(image ? { image } : {}),
      };
    }),
  };
};

const asAmountList = (
  value: unknown,
): { id: string; amount: number }[] => {
  if (Array.isArray(value)) {
    return value
      .map(item => {
        if (!item || typeof item !== 'object') {
          return null;
        }
        const id = String((item as { id?: unknown }).id || '');
        const rawAmount = (item as { amount?: unknown }).amount;
        if (rawAmount === null || rawAmount === undefined || rawAmount === '') {
          return null;
        }
        const amount = Number(rawAmount);
        if (!id || !Number.isFinite(amount)) {
          return null;
        }
        return { id, amount };
      })
      .filter((item): item is { id: string; amount: number } => item != null);
  }

  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .map(([id, raw]) => {
        if (raw === null || raw === undefined || raw === '') {
          return null;
        }
        const amount = Number(raw);
        if (!id || !Number.isFinite(amount)) {
          return null;
        }
        return { id, amount };
      })
      .filter((item): item is { id: string; amount: number } => item != null);
  }

  return [];
};

const asNullableNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : null;
};

const asSizeFormat = (value: unknown): string | undefined => {
  const format = String(value || '')
    .trim()
    .toLowerCase();
  if (format === 'g' || format === 'ml' || format === 'ud') {
    return format;
  }
  return undefined;
};

const asMatchingProducts = (value: unknown): GenericProductJsonMatch[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map(item => {
      if (!item || typeof item !== 'object') {
        return null;
      }
      const seller = String((item as { seller?: unknown }).seller || '')
        .trim()
        .toLowerCase();
      const productId = String(
        (item as { productId?: unknown; id?: unknown }).productId ||
          (item as { id?: unknown }).id ||
          '',
      ).trim();
      if (!seller || !productId) {
        return null;
      }
      return { seller, productId };
    })
    .filter((item): item is GenericProductJsonMatch => item != null);
};

export const parseGenericProductAiResult = (raw: unknown): GenericProductJsonResult => {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Result JSON must be an object');
  }

  const data = raw as Record<string, unknown>;
  const nutritionSource =
    data.nutrition && typeof data.nutrition === 'object'
      ? (data.nutrition as Record<string, unknown>)
      : data;

  const nutriScoreRaw = data.nutriScore;
  const nutriScore =
    nutriScoreRaw === 'A' ||
    nutriScoreRaw === 'B' ||
    nutriScoreRaw === 'C' ||
    nutriScoreRaw === 'D' ||
    nutriScoreRaw === 'E'
      ? nutriScoreRaw
      : null;

  return {
    categoryId: data.categoryId ? String(data.categoryId) : undefined,
    categoryName: data.categoryName ? String(data.categoryName) : undefined,
    sizeFormat: asSizeFormat(data.sizeFormat),
    matchingProducts: asMatchingProducts(data.matchingProducts),
    nameEn: String(data.nameEn || ''),
    descriptionEs: String(data.descriptionEs || data.description || ''),
    descriptionEn: String(data.descriptionEn || ''),
    weightPer100Ml: asNullableNumber(data.weightPer100Ml ?? data.weightPer100ml),
    weightPerUnit: asNullableNumber(data.weightPerUnit),
    nutrition: {
      calories: asNullableNumber(nutritionSource.calories),
      protein: asNullableNumber(nutritionSource.protein),
      carbohydrates: asNullableNumber(nutritionSource.carbohydrates),
      fat: asNullableNumber(nutritionSource.fat),
      saturatedFat: asNullableNumber(nutritionSource.saturatedFat),
      monounsaturatedFat: asNullableNumber(nutritionSource.monounsaturatedFat),
      polyunsaturatedFat: asNullableNumber(nutritionSource.polyunsaturatedFat),
      salt: asNullableNumber(nutritionSource.salt),
      sugar: asNullableNumber(nutritionSource.sugar),
      cholesterol: asNullableNumber(nutritionSource.cholesterol),
      fiber: asNullableNumber(nutritionSource.fiber),
      water: asNullableNumber(nutritionSource.water),
    },
    vitamins: asAmountList(data.vitamins),
    minerals: asAmountList(data.minerals),
    otherElements: (() => {
      const items = asAmountList(data.otherElements);
      const totalDissolvedSolids = asNullableNumber(data.totalDissolvedSolids);
      if (
        totalDissolvedSolids != null &&
        !items.some(item => item.id === 'total_dissolved_solids')
      ) {
        return [...items, { id: 'total_dissolved_solids', amount: totalDissolvedSolids }];
      }
      return items;
    })(),
    allergens: Array.isArray(data.allergens) ? (data.allergens as EAllergen[]) : null,
    nutriScore,
    storageConditions: asStorageCondition(data.storageConditions),
  };
};

export const saveGenericProductRequestJson = async (
  productName: string,
  data: unknown,
): Promise<string> => {
  const fileName = genericProductJsonFileName(productName);
  const response = await fetch('/__cestasmart/generic-product-request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName, data }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Failed to save ${fileName}`);
  }

  return `public/resources/products/request/${fileName}`;
};

export const parseGenericProductResultJsonText = (
  text: string,
): GenericProductJsonResult => parseGenericProductAiResult(JSON.parse(text));

const readResultJsonFile = async (
  fileName: string,
): Promise<{ fileName: string; result: GenericProductJsonResult } | null> => {
  const response = await fetch(
    `${GENERIC_PRODUCT_RESULT_DIR}/${encodeURIComponent(fileName)}?t=${Date.now()}`,
  );
  const text = await response.text();
  const trimmed = text.trim();

  if (!response.ok || !trimmed.startsWith('{')) {
    return null;
  }

  return {
    fileName,
    result: parseGenericProductResultJsonText(trimmed),
  };
};

const loadGenericProductResultJsonFromDisk = async (
  productName: string,
): Promise<{ fileName: string; result: GenericProductJsonResult } | null> => {
  const response = await fetch(
    `/__cestasmart/generic-product-result?name=${encodeURIComponent(productName)}&t=${Date.now()}`,
  );
  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as {
    ok?: boolean;
    fileName?: string;
    data?: unknown;
  };
  if (!payload?.ok || !payload.fileName) {
    return null;
  }

  return {
    fileName: payload.fileName,
    result: parseGenericProductAiResult(payload.data),
  };
};

const normalizeGenericProductFileKey = (value: string): string =>
  value
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/\.json$/i, '')
    .replace(/[\s_]+/g, '');

export const listGenericProductResultJsonFiles = async (): Promise<string[]> => {
  try {
    const response = await fetch(`/__cestasmart/generic-product-results?t=${Date.now()}`);
    if (response.ok) {
      const payload = (await response.json()) as { ok?: boolean; files?: unknown };
      if (payload?.ok && Array.isArray(payload.files)) {
        return payload.files.map(file => String(file));
      }
    }
  } catch {
    // Fall back to checking candidate names when the local Vite lister is unavailable.
  }

  return [];
};

export const candidateHasResultJson = (
  productName: string,
  resultFiles: string[],
): boolean => {
  const wantedKey = normalizeGenericProductFileKey(productName);
  const preferredName = genericProductResultJsonFileName(productName).normalize('NFC');
  return resultFiles.some(
    fileName =>
      fileName.normalize('NFC') === preferredName ||
      normalizeGenericProductFileKey(fileName) === wantedKey,
  );
};

export const loadGenericProductResultJson = async (
  productName: string,
): Promise<{ fileName: string; result: GenericProductJsonResult } | null> => {
  try {
    const fromDisk = await loadGenericProductResultJsonFromDisk(productName);
    if (fromDisk) {
      return fromDisk;
    }
  } catch {
    // Fall back to public files when the local Vite reader is unavailable.
  }

  const fileNames = [genericProductResultJsonFileName(productName)];

  for (const fileName of fileNames) {
    const loaded = await readResultJsonFile(fileName);
    if (loaded) {
      return loaded;
    }
  }

  return null;
};
