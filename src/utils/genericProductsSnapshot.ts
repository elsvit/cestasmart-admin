import { EProductsTypes, IProduct } from '~/types/IProduct';
import { IGenericProduct, IGenericProductCategory } from '~/types/IGenericProduct';
import { IProductsState } from '~/store/products/types';
import {
  GENERIC_PRODUCT_CANDIDATES_URL,
  GenericProductCandidate,
  GenericProductCandidateCategory,
  GenericProductCandidateMatch,
} from '~/utils/genericProductCandidates';

export const GENERIC_PRODUCTS_JSON_PATH = 'public/resources/products/generic_products.json';

export type GenericProductsSnapshot = GenericProductCandidateCategory[];

const sellerProductKey = (seller: string, productId: string): string =>
  `${String(seller).toLowerCase()}:${String(productId)}`;

const buildSellerProductLookup = (
  productsState?: IProductsState,
): Map<string, IProduct> => {
  const lookup = new Map<string, IProduct>();
  if (!productsState) {
    return lookup;
  }

  for (const [seller, sellerState] of Object.entries(productsState)) {
    const products = sellerState?.[EProductsTypes.PRODUCT] || [];
    for (const product of products) {
      lookup.set(sellerProductKey(seller, String(product.id)), product);
    }
  }

  return lookup;
};

const toCandidateMatch = (
  match: { seller?: string; id?: string; productId?: string },
  lookup: Map<string, IProduct>,
): GenericProductCandidateMatch => {
  const seller = String(match.seller || '').toLowerCase();
  const productId = String(match.productId || match.id || '');
  const sellerProduct = lookup.get(sellerProductKey(seller, productId));

  const candidateMatch: GenericProductCandidateMatch = {
    seller,
    productId,
  };
  if (sellerProduct?.price != null) {
    candidateMatch.price = sellerProduct.price;
  }
  if (sellerProduct?.productLink) {
    candidateMatch.productLink = sellerProduct.productLink;
  }
  const image = sellerProduct?.image || sellerProduct?.thumbnail;
  if (image) {
    candidateMatch.image = image;
  }
  if (sellerProduct?.name) {
    candidateMatch.name = sellerProduct.name;
  }
  if (sellerProduct?.size != null) {
    candidateMatch.size = sellerProduct.size;
  }
  if (sellerProduct?.sizeFormat) {
    candidateMatch.sizeFormat = sellerProduct.sizeFormat;
  }
  return candidateMatch;
};

const toCandidateProduct = (
  product: IGenericProduct,
  lookup: Map<string, IProduct>,
): GenericProductCandidate => ({
  id: product.id,
  name: product.name,
  nameEn: product.nameEn || null,
  description: product.description || null,
  descriptionEn: product.descriptionEn || null,
  sizeFormat: product.sizeFormat,
  weightPerUnit: product.weightPerUnit ?? null,
  weightPer100ml: product.weightPer100ml ?? null,
  image: product.image || null,
  thumbnail: product.thumbnail || null,
  matchingProducts: (product.matchingProducts || []).map(match => toCandidateMatch(match, lookup)),
  calories: product.calories ?? null,
  protein: product.protein ?? null,
  fat: product.fat ?? null,
  carbohydrates: product.carbohydrates ?? null,
  salt: product.salt ?? null,
  sugar: product.sugar ?? null,
  fiber: product.fiber ?? null,
  saturatedFat: product.saturatedFat ?? null,
  monounsaturatedFat: product.monounsaturatedFat ?? null,
  polyunsaturatedFat: product.polyunsaturatedFat ?? null,
  cholesterol: product.cholesterol ?? null,
  water: product.water ?? null,
  vitamins: product.vitamins ?? null,
  minerals: product.minerals ?? null,
  otherElements: product.otherElements ?? null,
  nutriScore: product.nutriScore ?? null,
  totalDissolvedSolids: product.totalDissolvedSolids ?? null,
  allergens: product.allergens ?? null,
  storageConditions: product.storageConditions ?? null,
  rate: product.rate ?? null,
});

const candidateCategoryLookup = (
  candidates: GenericProductCandidateCategory[] = [],
): { byId: Map<string, string>; byName: Map<string, string> } => {
  const byId = new Map<string, string>();
  const byName = new Map<string, string>();
  for (const category of candidates) {
    const categoryId = String(category.categoryId || '');
    if (!categoryId) {
      continue;
    }
    for (const product of category.categoryProducts || []) {
      if (product.id) {
        byId.set(String(product.id), categoryId);
      }
      if (product.name) {
        byName.set(product.name.trim().toLowerCase(), categoryId);
      }
    }
  }
  return { byId, byName };
};

export const buildGenericProductsSnapshot = (
  categories: IGenericProductCategory[],
  products: IGenericProduct[],
  productsState?: IProductsState,
  candidateCategories: GenericProductCandidateCategory[] = [],
): GenericProductsSnapshot => {
  const productsById = new Map(products.map(product => [product.id, product]));
  const lookup = buildSellerProductLookup(productsState);
  const candidateLookup = candidateCategoryLookup(candidateCategories);
  const placedIds = new Set<string>();

  const snapshot = categories.map(category => {
    const categoryProducts = (category.genericProductIds || [])
      .map(productId => productsById.get(productId))
      .filter((product): product is IGenericProduct => Boolean(product))
      .map(product => {
        placedIds.add(product.id);
        return toCandidateProduct(product, lookup);
      });

    return {
      categoryId: category.id,
      categoryName: category.name,
      categoryNameEn: category.nameEn || null,
      categoryProducts,
    };
  });

  const snapshotById = new Map(
    snapshot
      .filter(category => category.categoryId)
      .map(category => [String(category.categoryId), category]),
  );

  const stillUncategorized: GenericProductCandidate[] = [];
  for (const product of products) {
    if (placedIds.has(product.id)) {
      continue;
    }
    const categoryId =
      candidateLookup.byId.get(product.id) ||
      candidateLookup.byName.get(product.name.trim().toLowerCase());
    const target = categoryId ? snapshotById.get(categoryId) : undefined;
    if (target) {
      target.categoryProducts.push(toCandidateProduct(product, lookup));
      placedIds.add(product.id);
    } else {
      stillUncategorized.push(toCandidateProduct(product, lookup));
    }
  }

  if (stillUncategorized.length > 0) {
    snapshot.push({
      categoryId: null,
      categoryName: 'Uncategorized',
      categoryNameEn: null,
      categoryProducts: stillUncategorized,
    });
  }

  return snapshot;
};

const loadCandidateCategories = async (): Promise<GenericProductCandidateCategory[]> => {
  try {
    const response = await fetch(GENERIC_PRODUCT_CANDIDATES_URL);
    if (!response.ok) {
      return [];
    }
    const data = (await response.json()) as GenericProductCandidateCategory[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

export const saveGenericProductsJson = async (
  categories: IGenericProductCategory[],
  products: IGenericProduct[],
  productsState?: IProductsState,
): Promise<string> => {
  const candidateCategories = await loadCandidateCategories();
  const response = await fetch('/__cestasmart/generic-products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(
      buildGenericProductsSnapshot(categories, products, productsState, candidateCategories),
    ),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Failed to save ${GENERIC_PRODUCTS_JSON_PATH}`);
  }

  return GENERIC_PRODUCTS_JSON_PATH;
};
