import { ESeller, EProductsTypes, IProduct } from '~/types/IProduct';
import { IGenericProduct, IGenericProductCategory } from '~/types/IGenericProduct';
import { ESizeFormat } from '~/types/ISizes';
import { IProductsState } from '~/store/products/types';

export const GENERIC_PRODUCT_CANDIDATES_URL = '/resources/products/generic_products_candidates.json';
export const GENERIC_PRODUCT_CANDIDATES_PROGRESS_KEY = 'generic_products_json_import_processed';

export interface GenericProductCandidateMatch {
  seller: string;
  productId: string;
  price?: number;
  productLink?: string;
  image?: string;
  name?: string;
  size?: number;
  sizeFormat?: string;
}

export interface GenericProductCandidate {
  id?: string | null;
  name: string;
  nameEn?: string | null;
  description?: string | null;
  descriptionEn?: string | null;
  sizeFormat: string;
  weightPerUnit?: number | null;
  weightPer100ml?: number | null;
  image?: string | null;
  thumbnail?: string | null;
  matchingProducts: GenericProductCandidateMatch[];
  calories?: number | null;
  protein?: number | null;
  fat?: number | null;
  carbohydrates?: number | null;
  salt?: number | null;
  sugar?: number | null;
  fiber?: number | null;
  saturatedFat?: number | null;
  monounsaturatedFat?: number | null;
  polyunsaturatedFat?: number | null;
  cholesterol?: number | null;
  water?: number | null;
  vitamins?: IGenericProduct['vitamins'];
  minerals?: IGenericProduct['minerals'];
  otherElements?: IGenericProduct['otherElements'];
  nutriScore?: string | null;
  totalDissolvedSolids?: number | null;
  allergens?: IGenericProduct['allergens'];
  storageConditions?: IGenericProduct['storageConditions'];
  rate?: number | null;
}

export interface GenericProductCandidateCategory {
  categoryId?: string | null;
  categoryName: string;
  categoryNameEn?: string | null;
  categoryProducts: GenericProductCandidate[];
}

export interface FlattenedGenericProductCandidate extends GenericProductCandidate {
  categoryName: string;
  key: string;
}

export const candidateKey = (categoryName: string, name: string): string =>
  `${categoryName.trim().toLowerCase()}::${name.trim().toLowerCase()}`;

export const flattenGenericProductCandidates = (
  categories: GenericProductCandidateCategory[]
): FlattenedGenericProductCandidate[] =>
  categories.flatMap(category =>
    (category.categoryProducts || []).map(product => ({
      ...product,
      categoryName: category.categoryName,
      key: candidateKey(category.categoryName, product.name),
    }))
  );

export const loadGenericProductCandidates = async (): Promise<FlattenedGenericProductCandidate[]> => {
  const response = await fetch(GENERIC_PRODUCT_CANDIDATES_URL);
  if (!response.ok) {
    throw new Error(`Failed to load generic product candidates: ${response.status}`);
  }

  const data = (await response.json()) as GenericProductCandidateCategory[];
  return flattenGenericProductCandidates(Array.isArray(data) ? data : []);
};

export const readProcessedCandidateKeys = (): Set<string> => {
  try {
    const raw = localStorage.getItem(GENERIC_PRODUCT_CANDIDATES_PROGRESS_KEY);
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
};

export const writeProcessedCandidateKeys = (keys: Set<string>): void => {
  localStorage.setItem(GENERIC_PRODUCT_CANDIDATES_PROGRESS_KEY, JSON.stringify([...keys]));
};

export const findGenericCategoryByName = (
  categories: IGenericProductCategory[],
  categoryName: string
): IGenericProductCategory | undefined => {
  const target = categoryName.trim().toLowerCase();

  for (const category of categories) {
    if ((category.name || '').trim().toLowerCase() === target) {
      return category;
    }
    const nested = findGenericCategoryByName(category.categories || [], categoryName);
    if (nested) {
      return nested;
    }
  }

  return undefined;
};

export const findSellerProduct = (
  productsState: IProductsState,
  seller: string,
  productId: string
): IProduct | undefined => {
  const sellerKey = String(seller).toLowerCase() as ESeller;
  return productsState[sellerKey]?.[EProductsTypes.PRODUCT]?.find(
    product => String(product.id) === String(productId)
  );
};

export const buildGenericProductDraftFromCandidate = (
  candidate: FlattenedGenericProductCandidate,
  productsState: IProductsState
): IGenericProduct => {
  const matchingProducts = (candidate.matchingProducts || []).map(match => {
    const sellerProduct = findSellerProduct(productsState, match.seller, match.productId);
    return {
      seller: String(match.seller).toLowerCase() as ESeller,
      id: String(sellerProduct?.id ?? match.productId),
      size: sellerProduct?.size ?? match.size,
      sizeFormat: sellerProduct?.sizeFormat || match.sizeFormat,
    };
  });

  const firstMatch = matchingProducts[0]
    ? findSellerProduct(productsState, matchingProducts[0].seller, matchingProducts[0].id)
    : undefined;
  const jsonImage = candidate.matchingProducts?.find(match => match.image)?.image;
  const image = firstMatch?.image || firstMatch?.thumbnail || jsonImage || '';
  const thumbnail = firstMatch?.thumbnail || firstMatch?.image || jsonImage || '';
  const matchingSizeFormat =
    matchingProducts
      .map(match => findSellerProduct(productsState, match.seller, match.id)?.sizeFormat)
      .find(Boolean) ||
    candidate.matchingProducts?.map(match => match.sizeFormat).find(Boolean);

  return {
    id: candidate.id || '',
    name: candidate.name,
    nameEn: candidate.nameEn || undefined,
    description: candidate.description || '',
    descriptionEn: candidate.descriptionEn || undefined,
    sizeFormat:
      (matchingSizeFormat as ESizeFormat) ||
      (candidate.sizeFormat as ESizeFormat) ||
      ESizeFormat.G,
    weightPerUnit: candidate.weightPerUnit,
    weightPer100ml: candidate.weightPer100ml,
    matchingProducts,
    image: candidate.image || image,
    thumbnail: candidate.thumbnail || thumbnail,
    calories: candidate.calories,
    protein: candidate.protein,
    fat: candidate.fat,
    carbohydrates: candidate.carbohydrates,
    salt: candidate.salt,
    sugar: candidate.sugar,
    fiber: candidate.fiber,
    saturatedFat: candidate.saturatedFat,
    monounsaturatedFat: candidate.monounsaturatedFat,
    polyunsaturatedFat: candidate.polyunsaturatedFat,
    cholesterol: candidate.cholesterol,
    water: candidate.water,
    vitamins: candidate.vitamins,
    minerals: candidate.minerals,
    otherElements: candidate.otherElements,
    nutriScore: candidate.nutriScore,
    totalDissolvedSolids: candidate.totalDissolvedSolids,
    allergens: candidate.allergens,
    storageConditions: candidate.storageConditions,
    rate: candidate.rate,
  };
};

export const isCandidateAlreadySaved = (
  candidate: FlattenedGenericProductCandidate,
  genericProducts: IGenericProduct[],
  processedKeys: Set<string>
): boolean => {
  if (processedKeys.has(candidate.key)) {
    return true;
  }

  const candidateName = candidate.name.trim().toLowerCase();
  return genericProducts.some(product => product.name.trim().toLowerCase() === candidateName);
};
