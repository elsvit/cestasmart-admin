import { call, delay, put, takeEvery, select } from 'redux-saga/effects';

import { ESeller, EProductsTypes, IProductCategory, IProduct } from '~/types/IProduct';
import {
  IMercadonaCategoriesResponse,
  IMercadonaCategoryResponse,
  IMercadonaProductResponse,
} from '~/types/IMercadona';
import { ICarrefourProductsJSON } from '~/types/ICarrefour';
import { Lang } from '~/types';
import { ESizeFormat, ESellerSizeFormat } from '~/types/ISizes';
import {
  parseCarrefourJSONToStoreFormat,
  parseServerProductsToStoreFormat,
} from '~/utils/parsers';
import store, { api, IReduxStore } from '~/store/store';
import { isNotFound } from '~/services/server/http';
import { productsStorage } from '~/services/indexDB';
import { setError, setLoaded, setLoading, takeEveryDefault } from '~/store/common';
import { ServerCarrefourService, ServerMercadonaService } from '~/services/server';
import {
  IProductServerInsert,
  ICategoryServerUpdate, // This is the correct interface for categories
} from '~/services/server/types';
import { ServerPricesService } from '~/services/server/prices';
import {
  formatDateToYYYYMMDD,
  convertCarrefourPricesToServerFormat,
  fetchPricesFromJSON,
  IPricesServer,
} from '~/utils/priceUtils';
import { compareAndUpdateProductPrices, formatPriceChanges } from '~/utils/priceComparison';
import { getPackaging } from '~/utils/transform';
import { mergeDownloadedSellerCatalog } from '~/utils/mergeSellerCatalog';
import {
  updateSellerProductsAction,
  updateMercadonaCategoryWithProductsAction,
  updateProductSuccessAction,
  setCategoryIsNotFoodSuccessAction,
  addProductSuccessAction,
  removeProductSuccessAction,
  addCategorySuccessAction,
  updateCategorySuccessAction,
} from './actions';
import { ICarrefourProductsNutritionsJSON } from '~/types/ICarrefour';
import {
  EProductsActions,
  IGetMercadonaCategoryAction,
  IGetMercadonaProductAction,
  IUpdateProductAction,
  IUpdateSellerProductsAction,
  ISetProductsAction,
  IAddProductAction,
  IRemoveProductAction,
  IAddCategoryAction,
  IUpdateCategoryAction,
  IUpdateCategoryWithProductsAction,
  IProductsState,
  ISetCategoryIsNotFoodAction,
} from './types';
import { pricesStorage } from '~/services/indexDB/storages/pricesStorage';
import { markSellerCatalogReady } from './initialLoadGate';
import {
  catalogVersionChanged,
  loadCatalogVersions,
  rememberCatalogVersions,
} from '~/services/server/dataVersions';

interface ISellerService {
  // Basic CRUD operations
  getProducts(): Promise<any[]>;
  getCategories(): Promise<any[]>;
  getProductById(id: string): Promise<any | null>;
  getCategoryById(id: string): Promise<any | null>;
  createProduct(data: any): Promise<any>;
  createCategory(data: any): Promise<any>;
  updateProduct(id: string, data: any): Promise<any>;
  updateCategory(id: string, data: any): Promise<any>;
  deleteProduct(id: string): Promise<void>;
  deleteCategory(id: string): Promise<void>;

  // Bulk operations
  bulkUpsertCategories(categories: any[]): Promise<any[]>;
  bulkUpsertProducts(products: any[]): Promise<any[]>;
  getCategoryProducts(): Promise<any[]>;
  createCategoryProduct(data: any): Promise<any>;
  bulkCreateCategoryProducts(relationships: any[]): Promise<any[]>;
  bulkUpsertCategoryProducts(relationships: any[]): Promise<any[]>;

  // Cache management
  clearCache(): void;
}

// Simplify the interface to just use factory functions
const getUnitedMercadonaProduct = (
  existingProduct: IProduct,
  responseProduct: IMercadonaProductResponse
) => {
  let sizeFormat = responseProduct.price_instructions?.size_format || existingProduct?.sizeFormat;
  let size = responseProduct.price_instructions?.unit_size || existingProduct?.size || 0;
  let totalUnits =
    responseProduct.price_instructions?.total_units || existingProduct?.quantity || 1;

  if (sizeFormat?.toLowerCase() === ESellerSizeFormat.KG) {
    size = size * 1000;
    sizeFormat = ESizeFormat.G;
  }
  if (sizeFormat?.toLowerCase() === ESellerSizeFormat.L) {
    size = size * 1000;
    sizeFormat = ESizeFormat.ML;
  }

  return {
    seller: ESeller.MERCADONA,
    id: responseProduct.id.toString(),
    name: responseProduct.display_name || existingProduct?.name || '',
    quantity: totalUnits || existingProduct?.quantity || 1, // Default to 1 if total_units doesn't exist
    packaging: getPackaging(responseProduct.packaging) || existingProduct?.packaging || undefined, // Use packaging from product
    thumbnail: responseProduct.thumbnail || existingProduct?.thumbnail || undefined, // TODO check if this is correct
    image: existingProduct?.image || undefined, // TODO check if this is correct
    images: existingProduct?.images || undefined, // TODO check if this is correct
    sizeFormat: sizeFormat as ESizeFormat, // Use converted format
    size,
    udSizeFormat: existingProduct?.udSizeFormat,
    udSize: existingProduct?.udSize,
    price:
      parseFloat(responseProduct.price_instructions?.unit_price || '0') ||
      existingProduct?.price ||
      0,
    productLink: responseProduct.share_url || existingProduct?.productLink || '',
    protein: existingProduct?.protein || undefined,
    fat: existingProduct?.fat || undefined,
    carbohydrates: existingProduct?.carbohydrates || undefined,
    calories: existingProduct?.calories || undefined,
    caloriesPer100g: existingProduct?.caloriesPer100g || undefined,
    salt: existingProduct?.salt || undefined,
    sugar: existingProduct?.sugar || undefined,
    fiber: existingProduct?.fiber || undefined,
    saturatedFat: existingProduct?.saturatedFat || undefined,
    monounsaturatedFat: existingProduct?.monounsaturatedFat || undefined,
    polyunsaturatedFat: existingProduct?.polyunsaturatedFat || undefined,
    cholesterol: existingProduct?.cholesterol || undefined,
    sodium: existingProduct?.sodium || undefined,
    vitamins: existingProduct?.vitamins || undefined,
    minerals: existingProduct?.minerals || undefined,
    nutriScore: existingProduct?.nutriScore || undefined,
    totalDissolvedSolids: existingProduct?.totalDissolvedSolids || undefined,
    allergens: existingProduct?.allergens || undefined,
    storageConditions: existingProduct?.storageConditions || undefined,
    isDisabled: existingProduct?.isDisabled || undefined,
    rate: existingProduct?.rate,
    date: new Date().toISOString().split('T')[0],
  };
};

// Saga to handle Mercadona products fetching
export const getMercadonaProducts = async () => {
  const currentProductsState: any = store.getState().products;
  const currentMercadonaProducts =
    currentProductsState[ESeller.MERCADONA][EProductsTypes.PRODUCT] || [];
  const currentMercadonaCategories =
    currentProductsState[ESeller.MERCADONA][EProductsTypes.CATEGORY] || [];

  const categoriesResponse: IMercadonaCategoriesResponse = await api.mercadonaApi.getCategories(
    Lang.ES
  );
  const categoriesResults = categoriesResponse?.results;

  if (categoriesResults) {
    // Convert Mercadona categories to IProductCategory format
    const convertedCategories: IProductCategory[] = [];
    const allProducts: IProduct[] = [];

    // Add missing variable declarations
    const seenCategoryIds = new Set<string>();
    const seenProductIds = new Set<string>();

    // Process each main category
    for (const mainCategory of categoriesResults) {
      // Check if main category ID is already seen
      if (seenCategoryIds.has(mainCategory.id.toString())) {
        continue; // Skip this main category if ID is repeated
      }
      seenCategoryIds.add(mainCategory.id.toString());

      const subCategories = [];

      // Process each subcategory and get its products
      for (const subCategory of mainCategory.categories) {
        // Check if subcategory ID is already seen
        if (seenCategoryIds.has(subCategory.id.toString())) {
          continue; // Skip this subcategory if ID is repeated
        }
        seenCategoryIds.add(subCategory.id.toString());

        try {
          // Get products for this subcategory
          const categoryResponse: IMercadonaCategoryResponse = await api.mercadonaApi.getProducts(
            Lang.ES,
            Number(subCategory.id)
          );

          // Convert products to IProduct format and filter out duplicates
          const products: IProduct[] = categoryResponse.categories.flatMap(cat =>
            cat.products
              .filter(product => !seenProductIds.has(product.id)) // Skip if product ID already seen
              .map(product => {
                seenProductIds.add(product.id);
                const existingProduct = currentMercadonaProducts.find(
                  (p: IProduct) => String(p.id) === product.id.toString()
                );
                const unitedProduct = getUnitedMercadonaProduct(existingProduct, product);
                return unitedProduct;
              })
          );

          // Store only product IDs in the category
          const productIds = products.map(p => p.id.toString());

          subCategories.push({
            id: subCategory.id.toString(),
            name: subCategory.name,
            categories: [], // Initialize empty for subcategories
            productIds, // Store IDs, not full objects
          });

          // Add products to the main products array
          allProducts.push(...products);
        } catch (error) {
          console.error(`Error fetching products for subcategory ${subCategory.id}:`, error);
          // Add subcategory without products if API call fails
          subCategories.push({
            id: subCategory.id.toString(),
            name: subCategory.name,
            categories: [],
            productIds: [],
          });
        }
      }

      convertedCategories.push({
        id: mainCategory.id.toString(),
        name: mainCategory.name,
        categories: subCategories,
        productIds: [], // Main category product IDs
      });
    }

    const mergedCatalog = mergeDownloadedSellerCatalog({
      seller: ESeller.MERCADONA,
      existingProducts: currentMercadonaProducts,
      existingCategories: currentMercadonaCategories,
      downloadedProducts: allProducts,
      downloadedCategories: convertedCategories,
    });

    return {
      seller: ESeller.MERCADONA,
      [EProductsTypes.CATEGORY]: mergedCatalog.categories,
      [EProductsTypes.PRODUCT]: mergedCatalog.products,
      syncReport: mergedCatalog.syncReport,
    };
  }

  throw new Error('Failed to fetch Mercadona products');
};

const getMercadonaCategory = async ({ payload }: IGetMercadonaCategoryAction) => {
  const currentProductsState: any = store.getState().products;
  const currentCategories = currentProductsState[ESeller.MERCADONA][EProductsTypes.CATEGORY];
  const currentMercadonaProducts = currentProductsState[ESeller.MERCADONA][EProductsTypes.PRODUCT];
  // Find the category by ID
  const findCategoryById = (
    categories: IProductCategory[],
    targetId: number
  ): IProductCategory | null => {
    for (const category of categories) {
      if (category.id === targetId.toString()) {
        return category;
      }
      if (category.categories && category.categories.length > 0) {
        const found = findCategoryById(category.categories, targetId);
        if (found) return found;
      }
    }
    return null;
  };

  const category = findCategoryById(currentCategories, payload.categoryId);

  if (!category) {
    console.error(`Category with ID ${payload.categoryId} not found`);
    return;
  }

  // Fetch products for this specific category
  const categoryResponse: IMercadonaCategoryResponse = await api.mercadonaApi.getProducts(
    Lang.ES,
    payload.categoryId
  );

  // Convert products to IProduct format
  const products: IProduct[] = categoryResponse.categories.flatMap(cat =>
    cat.products.map(product => {
      const existingProduct = currentMercadonaProducts.find(
        (p: IProduct) => p.id === product.id.toString()
      );
      const unitedProduct = getUnitedMercadonaProduct(existingProduct, product);
      return unitedProduct;
    })
  );

  // Create updated category with product IDs, not full products
  const updatedCategory: IProductCategory = {
    ...category,
    productIds: products.map(p => p.id.toString()), // Store IDs, not full objects
  };

  return {
    seller: ESeller.MERCADONA,
    category: updatedCategory,
  };
};

function* updateProductSaga({ payload }: IUpdateProductAction): Generator<any, void, any> {
  try {
    const { seller, product } = payload;
    // TODO: Implement product update logic
  } catch (error) {
    console.error('Error updating product:', error);
  }
}

// Add this saga function
const getCarrefourProductsFromJSON = async () => {
  const currentProductsState: any = store.getState().products;
  const currentCarrefourData = currentProductsState[ESeller.CARREFOUR];
  // Fetch the JSON file
  const response = await fetch('/resources/carrefour/products.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch Carrefour JSON: ${response.status}`);
  }

  const carrefourData: ICarrefourProductsJSON = await response.json();
  let nutritions: ICarrefourProductsNutritionsJSON[] = [];
  try {
    const nutritionsResponse = await fetch('/resources/carrefour/products-nutritions.json');
    // if (!nutritionsResponse.ok) {
    //   throw new Error(`Failed to fetch Carrefour nutritions JSON: ${nutritionsResponse.status}`);
    // }
    nutritions = (await nutritionsResponse.json()) as ICarrefourProductsNutritionsJSON[];
  } catch (error) {
    console.error('Error fetching Carrefour nutritions:', error);
  }

  // Convert the data to the required format
  const { categories, products } = parseCarrefourJSONToStoreFormat({
    carrefourData,
    nutritions,
    currentCarrefourData,
  });

  const mergedCatalog = mergeDownloadedSellerCatalog({
    seller: ESeller.CARREFOUR,
    existingProducts: currentCarrefourData?.[EProductsTypes.PRODUCT] || [],
    existingCategories: currentCarrefourData?.[EProductsTypes.CATEGORY] || [],
    downloadedProducts: products,
    downloadedCategories: categories,
  });

  return {
    seller: ESeller.CARREFOUR,
    [EProductsTypes.CATEGORY]: mergedCatalog.categories,
    [EProductsTypes.PRODUCT]: mergedCatalog.products,
    syncReport: mergedCatalog.syncReport,
  };
};

const getMercadonaProduct = async ({ productId }: IGetMercadonaProductAction['payload']) => {
  // Fetch the specific product
  const productResponse: IMercadonaProductResponse = await api.mercadonaApi.getProduct(
    Lang.ES,
    productId
  );

  if (productResponse) {
    // Convert the product response to IProduct format
    let sizeFormat = productResponse.price_instructions.size_format;
    let size = productResponse.price_instructions.unit_size;

    // Convert kg to g and l to ml (same logic as in getMercadonaProductsSaga)
    if (sizeFormat.toLowerCase() === ESizeFormat.KG) {
      size = size * 1000;
      sizeFormat = ESizeFormat.G;
    }
    if (sizeFormat.toLowerCase() === ESizeFormat.L) {
      size = size * 1000;
      sizeFormat = ESizeFormat.ML;
    }

    const convertedProduct: IProduct = {
      id: productResponse.id,
      name: productResponse.display_name,
      quantity: 1,
      packaging: productResponse.packaging,
      thumbnail: productResponse.thumbnail,
      sizeFormat: sizeFormat as ESizeFormat, // Cast to ESizeFormat
      size,
      price: parseFloat(productResponse.price_instructions.unit_price),
      seller: ESeller.MERCADONA,
      images: productResponse.photos?.map((photo: any) => photo.zoom || photo.regular),
      productLink: productResponse.share_url,
      date: new Date().toISOString(),
      // pricePerUnit: parseFloat(productResponse.price_instructions.unit_price), // TODO
    };

    return {
      seller: ESeller.MERCADONA,
      product: convertedProduct,
    };
  }
};

// Add this new saga function
function* updateProductsSaga({ payload }: IUpdateSellerProductsAction): Generator<any, void, any> {
  try {
    // Save to IndexedDB whenever products are updated
    yield productsStorage.setSellerProducts({
      type: EProductsActions.SET_SELLER_PRODUCTS,
      payload,
    });
  } catch (error) {
    console.error('Error saving products to IndexedDB:', error);
  }
}

// New saga functions to handle IndexedDB operations for all modification actions

function* setProductsSaga({ payload }: ISetProductsAction): Generator<any, void, any> {
  try {
    // Save to IndexedDB when products are set
    yield productsStorage.setSellerProducts({
      type: EProductsActions.SET_SELLER_PRODUCTS,
      payload,
    });
  } catch (error) {
    console.error('Error setting products:', error);
  }
}

export const updateProduct = async (
  payload: IUpdateProductAction['payload']
): Promise<IUpdateProductAction['payload'] | undefined> => {
  const { seller, product } = payload;

  let sellerService;
  if (seller === ESeller.MERCADONA) {
    sellerService = ServerMercadonaService.getInstance();
  } else if (seller === ESeller.CARREFOUR) {
    sellerService = ServerCarrefourService.getInstance();
  } else {
    console.warn(`No catalog service available for seller: ${seller}`);
    return;
  }

  // Convert the product to Server format and update
  const serverProductData = {
    id: product.id,
    name: product.name,
    description: product.description,
    brand: product.brand,
    quantity: product.quantity,
    packaging: product.packaging,
    size_format: product.sizeFormat,
    size: product.size,
    image: product.image,
    thumbnail: product.thumbnail,
    images: product.images,
    product_link: product.productLink,
    price: product.price,
    price_per_unit: product.pricePerUnit,
    seller: product.seller,
    protein: product.protein,
    fat: product.fat,
    carbohydrates: product.carbohydrates,
    calories: product.calories,
    calories_per_100g: product.caloriesPer100g,
    salt: product.salt,
    sugar: product.sugar,
    fiber: product.fiber,
    saturated_fat: product.saturatedFat,
    monounsaturated_fat: product.monounsaturatedFat,
    polyunsaturated_fat: product.polyunsaturatedFat,
    cholesterol: product.cholesterol,
    sodium: product.sodium,
    vitamins: product.vitamins,
    minerals: product.minerals,
    nutri_score: product.nutriScore,
    total_dissolved_solids: product.totalDissolvedSolids,
    allergens: product.allergens,
    storage_conditions: product.storageConditions,
    date: product.date,
    is_disabled: product.isDisabled,
  };

  // Update the product in Server
  const res = await sellerService.updateProduct(product.id, serverProductData);
  console.log(`✅ Product ${product.id} updated successfully in both IndexedDB and Server`);

  // Update product in IndexedDB
  await productsStorage.setProduct(seller, product);

  return payload;
};

function* updateCategoryWithProductsSaga({
  payload,
}: IUpdateCategoryWithProductsAction): Generator<any, void, any> {
  try {
    // Get current state to save full products data to IndexedDB
    const currentState: IProductsState = yield select((state: any) => state.products);
    const sellerData = currentState[payload.seller];
    yield productsStorage.setSellerProducts({
      type: EProductsActions.SET_SELLER_PRODUCTS,
      payload: {
        seller: payload.seller,
        [EProductsTypes.CATEGORY]: sellerData[EProductsTypes.CATEGORY],
        [EProductsTypes.PRODUCT]: sellerData[EProductsTypes.PRODUCT],
      },
    });
  } catch (error) {
    console.error('Error updating category and products:', error);
  }
}

function* convertSizeFormatsSaga(): Generator<any, void, any> {
  try {
    // Get current state to save converted data to IndexedDB
    const currentState: IProductsState = yield select((state: any) => state.products);

    // Save data for all sellers
    for (const seller of Object.values(ESeller)) {
      const sellerData = currentState[seller];
      yield productsStorage.setSellerProducts({
        type: EProductsActions.SET_SELLER_PRODUCTS,
        payload: {
          seller,
          [EProductsTypes.CATEGORY]: sellerData[EProductsTypes.CATEGORY],
          [EProductsTypes.PRODUCT]: sellerData[EProductsTypes.PRODUCT],
        },
      });
    }
  } catch (error) {
    console.error('Error converting size formats:', error);
  }
}

function* resetProductsSaga(): Generator<any, void, any> {
  try {
    // Reset products in IndexedDB for all sellers
    // yield productsStorage.resetProducts(); // TODO: add this back in
  } catch (error) {
    console.error('Error resetting products:', error);
  }
}

function* resetGenericProductsSaga(): Generator<any, void, any> {
  try {
    // Reset general products in IndexedDB
    // yield cestaSmartDB.setGenericProducts.bind(cestaSmartDB)([], []); // TODO: add this back in
  } catch (error) {
    console.error('Error resetting general products:', error);
  }
}

const setCategoryIsNotFoodInSaga = async (payload: ISetCategoryIsNotFoodAction['payload']) => {
  const { seller, categoryId, isNotFood } = payload;

  // Get current state to save full products data to IndexedDB
  const currentState: IProductsState = store.getState().products;
  const sellerData = currentState[payload.seller];

  // Update Server
  let sellerService: ISellerService;
  if (seller === ESeller.MERCADONA) {
    sellerService = ServerMercadonaService.getInstance();
  } else if (seller === ESeller.CARREFOUR) {
    sellerService = ServerCarrefourService.getInstance();
  } else {
    console.warn(`No catalog service available for seller: ${seller}`);
    return;
  }

  // Helper function to recursively update categories in Server
  const updateCategoryRecursively = async (category: IProductCategory) => {
    try {
      console.log(`Updating category ${category.id} with isNotFood: ${isNotFood}`);

      // Update current category
      const result = await sellerService.updateCategory(category.id, {
        is_not_food: isNotFood,
        updated_at: new Date().toISOString(),
      });

      console.log(`✅ Successfully updated category ${category.id}:`, result);

      // Recursively update subcategories
      if (category.categories && category.categories.length > 0) {
        for (const subcategory of category.categories) {
          await updateCategoryRecursively(subcategory);
        }
      }
    } catch (error) {
      console.error(`❌ Error updating category ${category.id}:`, error);
      throw error;
    }
  };

  // Find and update the target category and all its subcategories
  const findAndUpdateCategory = async (categories: IProductCategory[]): Promise<boolean> => {
    for (const category of categories) {
      if (category.id === categoryId) {
        // Found the target category, update it and all subcategories
        await updateCategoryRecursively(category);
        return true;
      }
      if (category.categories && category.categories.length > 0) {
        if (await findAndUpdateCategory(category.categories)) {
          return true;
        }
      }
    }
    return false;
  };

  try {
    // Find and update the category in Server
    const categoryFound = await findAndUpdateCategory(sellerData[EProductsTypes.CATEGORY]);

    if (categoryFound) {
      console.log(
        `✅ Category ${categoryId} and its subcategories updated in Server with isNotFood: ${isNotFood}`
      );
    } else {
      console.warn(`⚠️ Category ${categoryId} not found in Server`);
    }
  } catch (error) {
    console.error(`❌ Error updating categories in Server:`, error);
    throw error;
  }

  return payload;
};

// Common helper function to flatten categories and assign parent IDs
const flattenCategories = (cats: IProductCategory[], parentId?: string): ICategoryServerUpdate[] => {
  // Change return type to ICategoryProductServerBase
  const flattened: ICategoryServerUpdate[] = [];

  cats.forEach((cat, index) => {
    // Add current category
    flattened.push({
      id: cat.id.toString(),
      name: cat.name || '',
      parent_id: parentId,
      is_not_food: cat.isNotFood || false,
      order_index: index,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    // Recursively process subcategories
    if (cat.categories && cat.categories.length > 0) {
      flattened.push(...flattenCategories(cat.categories, cat.id.toString()));
    }
  });

  return flattened;
};

// Common helper function to convert products to Server format
const convertProductsToServerFormat = (products: IProduct[]): IProductServerInsert[] => {
  return products.map(product => ({
    id: product.id.toString(),
    name: product.name,
    description: product.description || '',
    brand: product.brand || undefined,
    quantity: product.quantity || 1,
    packaging: product.packaging || undefined,
    size_format: product.sizeFormat || '',
    size: product.size || 0,
    image: product.image || undefined,
    thumbnail: product.thumbnail || undefined,
    images: product.images || undefined,
    product_link: product.productLink || undefined,
    price: product.price || undefined,
    protein: product.protein || undefined,
    fat: product.fat || undefined,
    carbohydrates: product.carbohydrates || undefined,
    calories: product.calories || undefined,
    calories_per_100g: product.caloriesPer100g || undefined,
    salt: product.salt || undefined,
    sugar: product.sugar || undefined,
    fiber: product.fiber || undefined,
    saturated_fat: product.saturatedFat || undefined,
    monounsaturated_fat: product.monounsaturatedFat || undefined,
    polyunsaturated_fat: product.polyunsaturatedFat || undefined,
    cholesterol: product.cholesterol || undefined,
    sodium: product.sodium || undefined,
    vitamins: product.vitamins || undefined,
    minerals: product.minerals || undefined,
    nutri_score: product.nutriScore || undefined,
    total_dissolved_solids: product.totalDissolvedSolids || undefined,
    allergens: product.allergens || undefined,
    storage_conditions: product.storageConditions || undefined,
    is_disabled: product.isDisabled || false,
    date: product.date || undefined,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));
};

// This function works for both Carrefour and Mercadona
function* uploadSellerDataToServerSaga(
  seller: ESeller, // Can be ESeller.CARREFOUR or ESeller.MERCADONA
  sellerService: ISellerService // Can be ServerCarrefourService or ServerMercadonaService
): Generator<any, void, any> {
  try {
    console.log(`=== Starting ${seller} upload saga ===`);

    // Get current state
    const currentState: IProductsState = yield select((state: IReduxStore) => state.products);
    const sellerData = currentState[seller];

    if (!sellerData) {
      console.warn(`No ${seller} data found in Redux state`);
      return;
    }

    const categories = sellerData[EProductsTypes.CATEGORY] || [];
    const products = sellerData[EProductsTypes.PRODUCT] || [];

    console.log(
      `${seller} data found: ${categories.length} categories, ${products.length} products`
    );

    if (categories.length === 0 && products.length === 0) {
      console.warn(`No ${seller} categories or products to upload`);
      return;
    }

    // Upload categories first (if any)
    let uploadedCategoryIds: Set<string> = new Set();
    if (categories.length > 0) {
      try {
        console.log(`Uploading ${categories.length} ${seller} categories...`);

        const serverCategories = flattenCategories(categories);

        const uploadedCategories = yield call(async () => {
          return await sellerService.bulkUpsertCategories(serverCategories);
        });

        console.log(`Successfully uploaded ${uploadedCategories.length} ${seller} categories`);

        // Store uploaded category IDs for reference
        uploadedCategories.forEach((cat: any) => uploadedCategoryIds.add(cat.id));
      } catch (error) {
        console.error(`Error uploading ${seller} categories to Server:`, error);
        return;
      }
    }

    // Upload products (if any)
    if (products.length > 0) {
      try {
        console.log(`✅ REACHING PRODUCT UPLOAD SECTION for ${seller}`);
        console.log(`Products to process: ${products.length}`);

        // Filter products to only include those with valid category references (if category validation is needed)
        let validProducts = products;

        console.log(`Found ${validProducts.length} valid products out of ${products.length} total`);

        if (validProducts.length === 0) {
          console.error(`❌ NO VALID PRODUCTS FOUND for ${seller} - ALL PRODUCTS FILTERED OUT`);
          return;
        }

        // Convert products to Server format
        const serverProducts = convertProductsToServerFormat(validProducts);

        console.log(`Attempting to upsert ${serverProducts.length} products...`);
        console.log('Sample Server product:', serverProducts[0]);

        // Use upsert to handle both new and existing products
        const result = yield call(async () => {
          return await sellerService.bulkUpsertProducts(serverProducts);
        });

        console.log('Product upsert result:', result);

        console.log(
          `Successfully processed ${validProducts.length} ${seller} products in Server (upsert)`
        );

        if (validProducts.length < products.length) {
          console.warn(
            `Skipped ${products.length - validProducts.length} products with invalid category references`
          );
        }
      } catch (error) {
        console.error(`Error uploading ${seller} products to Server:`, error);
        const errorDetails = getErrorDetails(error);
        console.error(
          'Error details:',
          errorDetails.message,
          errorDetails.code,
          errorDetails.details
        );
      }
    }

    // NEW: Create category-product relationships if both exist
    if (categories.length > 0 && products.length > 0) {
      try {
        console.log(`Creating ${seller} category-product relationships...`);

        // First, get existing relationships to avoid duplicates
        const existingRelationships = yield call(async () => {
          return await sellerService.getCategoryProducts();
        });

        console.log(`Found ${existingRelationships.length} existing relationships`);

        const existingRelationshipKeys = new Set(
          existingRelationships.map((rel: any) => `${rel.category_id}_${rel.product_id}`)
        );

        // Define the relationship type explicitly
        interface ICategoryProductRelationship {
          category_id: string;
          product_id: string;
        }

        const relationships: ICategoryProductRelationship[] = [];
        const relationshipKeys = new Set<string>(); // Track unique relationships within this batch

        // Helper function to recursively process categories and their nested subcategories
        const processCategoryForRelationships = (category: IProductCategory) => {
          // Check if this category has productIds (direct products)
          if (category.productIds && category.productIds.length > 0) {
            for (const productId of category.productIds) {
              const relationshipKey = `${category.id}_${productId}`;

              // Only create if relationship doesn't already exist AND isn't duplicated in this batch
              if (
                !existingRelationshipKeys.has(relationshipKey) &&
                !relationshipKeys.has(relationshipKey)
              ) {
                relationships.push({
                  category_id: category.id,
                  product_id: productId,
                });
                relationshipKeys.add(relationshipKey); // Mark this relationship as processed
              } else {
                if (existingRelationshipKeys.has(relationshipKey)) {
                  console.log(
                    `Relationship ${relationshipKey} already exists in database, skipping...`
                  );
                } else {
                  console.log(
                    `Relationship ${relationshipKey} duplicated in this batch, skipping...`
                  );
                }
              }
            }
          }

          // Recursively process nested categories/subcategories
          if (category.categories && category.categories.length > 0) {
            category.categories.forEach(processCategoryForRelationships);
          }
        };

        // Process all categories recursively
        categories.forEach(processCategoryForRelationships);

        if (relationships.length > 0) {
          console.log(
            `Creating ${relationships.length} unique category-product relationships in bulk...`
          );
          console.log('Sample relationships:', relationships.slice(0, 3));

          // Use bulk upsert instead of insert to handle duplicates gracefully
          const result = yield call(async () => {
            return await sellerService.bulkUpsertCategoryProducts(relationships);
          });

          console.log(
            `Successfully processed ${result.length} ${seller} category-product relationships in bulk`
          );
        } else {
          console.log(
            `All ${seller} category-product relationships already exist or are duplicates`
          );
        }
      } catch (error) {
        console.error(`Error creating ${seller} category-product relationships:`, error);

        // Log more details about the error
        if (error && typeof error === 'object' && 'message' in error) {
          console.error('Error details:', {
            message: error.message,
            code: (error as any).code,
            details: (error as any).details,
            hint: (error as any).hint,
          });
        }
      }
    }

    console.log(`${seller} data upload to Server completed`);
  } catch (error) {
    console.error(`Error in uploadSellerDataToServerSaga for ${seller}:`, error);
  }
}

// Helper function to safely extract error details
const getErrorDetails = (error: unknown) => {
  if (error && typeof error === 'object') {
    const errorObj = error as any;
    return {
      message: errorObj.message || 'Unknown error',
      code: errorObj.code || 'No code',
      details: errorObj.details || 'No details',
    };
  }
  return {
    message: String(error),
    code: 'No code',
    details: 'No details',
  };
};

// Simplify the interface to just use factory functions
interface ISellerUploadConfig {
  seller: ESeller;
  serviceFactory: () => ISellerService;
  tablePrefix: string;
}

// Update the configuration to use factory functions
const SELLER_UPLOAD_CONFIGS: Partial<Record<ESeller, ISellerUploadConfig>> = {
  [ESeller.CARREFOUR]: {
    seller: ESeller.CARREFOUR,
    serviceFactory: () => ServerCarrefourService.getInstance(),
    tablePrefix: 'carrefour',
  },
  [ESeller.MERCADONA]: {
    seller: ESeller.MERCADONA,
    serviceFactory: () => ServerMercadonaService.getInstance(),
    tablePrefix: 'mercadona',
  },
};

// Update the generic saga to use the factory
function* uploadSellerDataToServerGenericSaga(seller: ESeller): Generator<any, void, any> {
  try {
    const config = SELLER_UPLOAD_CONFIGS[seller];
    if (!config) {
      console.error(`No upload configuration found for seller: ${seller}`);
      return;
    }

    // Use the singleton instance instead of creating a new client
    const sellerService = config.serviceFactory();

    yield call(uploadSellerDataToServerSaga, seller, sellerService);
  } catch (error) {
    console.error(`Error in uploadSellerDataToServerGenericSaga for ${seller}:`, error);
  }
}

// Updated individual sagas using the generic approach
function* uploadCarrefourProductsToServerSaga(): Generator<any, void, any> {
  yield call(uploadSellerDataToServerGenericSaga, ESeller.CARREFOUR);
}

function* uploadMercadonaProductsToServerSaga(): Generator<any, void, any> {
  yield call(uploadSellerDataToServerGenericSaga, ESeller.MERCADONA);
}

// Update the saga to use our new services for initial loading
function* getInitialProductsSaga(): Generator<any, void, any> {
  const actionType = EProductsActions.GET_INITIAL_PRODUCTS;

  yield put(setLoading({ actionType }));
  try {
    console.log('🔄 Step 1: Loading products and categories from IndexedDB...');

    for (const seller of Object.values(ESeller)) {
      const products = yield call(productsStorage.getProducts, seller);

      if (products) {
        if (
          products[EProductsTypes.PRODUCT]?.length > 0 ||
          products[EProductsTypes.CATEGORY]?.length > 0
        ) {
          yield put(
            updateSellerProductsAction({
              seller,
              [EProductsTypes.CATEGORY]: products[EProductsTypes.CATEGORY] || [],
              [EProductsTypes.PRODUCT]: products[EProductsTypes.PRODUCT] || [],
            })
          );
        }
      }
    }

    // Download seller catalogs from Hetzner after the saved lists are on screen.
    // Seller requests use the shared queue at high priority, one at a time, so
    // generic, dishes, and image calls cannot reset the Hetzner connection.
    // Carrefour first. The Mercadona product list is large enough to drop the
    // API connection, and that used to run before Carrefour was requested.
    const serverLoadOrder = [ESeller.CARREFOUR, ESeller.MERCADONA];

    for (const seller of serverLoadOrder) {
      let loaded = false;
      for (let attempt = 0; attempt < 6 && !loaded; attempt += 1) {
      try {
        if (attempt > 0) {
          yield delay(2000 * attempt);
        }
        const sellerService = SELLER_UPLOAD_CONFIGS[seller]?.serviceFactory();
        if (sellerService) {
          const currentStateBefore: IProductsState = yield select((state: any) => state.products);
          const savedSellerData = currentStateBefore[seller] || {};
          const savedCategories = savedSellerData[EProductsTypes.CATEGORY] || [];
          const savedProducts = savedSellerData[EProductsTypes.PRODUCT] || [];
          yield call(loadCatalogVersions);
          const versionPrefix = `sellersData.${seller}`;
          const downloadCategories = catalogVersionChanged(
            `${versionPrefix}.categories`,
            savedCategories.length > 0
          );
          const downloadProducts = catalogVersionChanged(
            `${versionPrefix}.products`,
            savedProducts.length > 0
          );
          const downloadLinks = catalogVersionChanged(
            `${versionPrefix}.categoryProducts`,
            savedCategories.length > 0
          );

          if (!downloadCategories && !downloadProducts && !downloadLinks) {
            console.log(`✅ ${seller} catalog version matches local data`);
            loaded = true;
            continue;
          }

          (sellerService as any).clearCache();
          // One seller at a time. A parallel Mercadona download drops the Hetzner connection.
          const [serverCategories, serverProducts, serverCategoryProducts] = yield call(
            async () => {
              const categories =
                downloadCategories || downloadLinks ? await sellerService.getCategories() : [];
              const products = downloadProducts ? await sellerService.getProducts() : [];
              const categoryProducts =
                downloadCategories || downloadLinks
                  ? await sellerService.getCategoryProducts()
                  : [];
              return [categories, products, categoryProducts];
            }
          );

          const convertedProducts = downloadProducts
            ? parseServerProductsToStoreFormat(serverProducts, seller)
            : [];

          const plainConvertedCategories: IProductCategory[] = serverCategories?.map(
            (cat: any) => ({
              id: cat.id,
              name: cat.name,
              productIds: serverCategoryProducts
                ?.filter((rel: any) => rel.category_id === cat.id)
                .map((rel: any) => rel.product_id),
              categories: [],
              isNotFood: cat.is_not_food || false,
              parentId: cat.parent_id,
              orderIndex: cat.order_index,
            })
          );

          const convertedCategories: IProductCategory[] = plainConvertedCategories
            .filter((cat: any) => !cat.parentId)
            .map((cat: any) => ({
              id: cat.id,
              name: cat.name,
              productIds: cat.productIds,
              categories: plainConvertedCategories
                .filter((c: any) => c.parentId === cat.id)
                .sort((a: any, b: any) => a.name.toLowerCase().localeCompare(b.name.toLowerCase())),
              isNotFood: cat.isNotFood,
            }))
            .sort((a: any, b: any) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));

          const currentState: IProductsState = yield select((state: any) => state.products);
          const currentSellerData = currentState[seller] || {};
          const currentCategories = currentSellerData[EProductsTypes.CATEGORY] || [];
          const currentProducts = currentSellerData[EProductsTypes.PRODUCT] || [];

          const mergedCategories =
            downloadCategories || downloadLinks
              ? convertedCategories.length > 0
                ? convertedCategories
                : currentCategories
              : currentCategories;

          // Hetzner is the source of truth for products that came back from the server.
          const existingProductMap = new Map(currentProducts.map(p => [p.id, p]));
          convertedProducts.forEach(serverProduct => {
            existingProductMap.set(serverProduct.id, serverProduct);
          });

          const mergedProducts =
            downloadProducts && convertedProducts.length > 0
              ? Array.from(existingProductMap.values())
              : currentProducts;

          yield put(
            updateSellerProductsAction({
              seller,
              [EProductsTypes.CATEGORY]: mergedCategories,
              [EProductsTypes.PRODUCT]: mergedProducts,
            })
          );

          const remembered: string[] = [];
          if (downloadProducts) {
            remembered.push(`${versionPrefix}.products`);
          }
          if (downloadCategories || downloadLinks) {
            remembered.push(`${versionPrefix}.categories`, `${versionPrefix}.categoryProducts`);
          }
          yield call(rememberCatalogVersions, remembered);

          console.log(
            `✅ Merged and updated ${mergedProducts.length} products and ${mergedCategories.length} categories for ${seller}`
          );
          loaded = true;
        } else {
          loaded = true;
        }
      } catch (error) {
        console.error(`❌ Error loading ${seller} data from Server:`, error);
      }
      }
    }

    console.log('✅ Initial products loading completed successfully');
  } catch (error) {
    console.error('❌ Error in getInitialProductsSaga:', error);
    // Fix the error type issue by creating a proper IError object
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorCode =
      error instanceof Error && 'code' in error ? String((error as any).code) : 'UNKNOWN_ERROR';

    yield put(
      setError({
        actionType,
        error: {
          code: errorCode,
          message: errorMessage,
        },
      })
    );
  } finally {
    markSellerCatalogReady();
    yield put(setLoaded({ actionType }));
  }
}

function* updateCarrefourPricesSaga(): Generator<any, void, any> {
  try {
    console.log('🔄 Starting Carrefour prices update...');

    // Use the singleton instance instead of creating a new client
    const pricesService = ServerPricesService.getInstance();

    // 2. Fetch prices from Server
    const existingPrices = yield call([pricesService, 'getPricesBySeller'], ESeller.CARREFOUR);

    // 3. Fetch prices from JSON file
    const pricesData = yield call(fetchPricesFromJSON);

    // 4. Get current products from Redux store
    const currentState = yield select((state: any) => state.products);
    const currentProducts = currentState[ESeller.CARREFOUR]?.[EProductsTypes.PRODUCT] || [];

    // 5. Compare new prices with existing prices and update products
    const priceComparisonResult = compareAndUpdateProductPrices(
      currentProducts,
      pricesData.prices,
      ESeller.CARREFOUR
    );

    if (priceComparisonResult.updatedCount > 0) {
      console.log(`🔄 Updating ${priceComparisonResult.updatedCount} products with new prices...`);

      // Show price changes to user
      const changesMessage = formatPriceChanges(priceComparisonResult.changes);
      console.log(changesMessage);

      // Update products in Redux store
      yield put(
        updateSellerProductsAction({
          seller: ESeller.CARREFOUR,
          [EProductsTypes.CATEGORY]:
            currentState[ESeller.CARREFOUR]?.[EProductsTypes.CATEGORY] || [],
          [EProductsTypes.PRODUCT]: priceComparisonResult.updatedProducts,
        })
      );

      console.log('✅ Products updated in Redux store');
    } else {
      console.log('ℹ️ No price changes detected in products');
    }

    // 6. Convert date format and check if combination exists
    const formattedDate = formatDateToYYYYMMDD(pricesData.date);
    const existingPriceRecord = existingPrices.find(
      (price: any) => price.date === formattedDate && price.seller === ESeller.CARREFOUR
    );

    if (existingPriceRecord) {
      // 7. Show confirmation dialog if combination exists
      console.log(`⚠️ Price record for ${formattedDate} already exists in Server`);

      const shouldUpdate = yield call(showPriceUpdateConfirmation, {
        existingTotal: existingPriceRecord.total_products,
        newTotal: pricesData.totalProducts,
        date: formattedDate,
        seller: ESeller.CARREFOUR,
        priceChanges: priceComparisonResult.changes,
      });

      if (shouldUpdate) {
        // 8. Update existing record
        console.log('🔄 Updating existing price record...');
        const updatedPriceData = convertCarrefourPricesToServerFormat(
          pricesData,
          ESeller.CARREFOUR
        );

        // Update in Server
        yield call(
          [pricesService, 'updatePrice'],
          formattedDate,
          ESeller.CARREFOUR,
          updatedPriceData
        );

        // Update in IndexDB
        yield call(pricesStorage.updatePrice, formattedDate, ESeller.CARREFOUR, updatedPriceData);

        console.log('✅ Price record updated successfully in both Server and IndexDB');
      } else {
        console.log('❌ Price update cancelled by user');
      }
    } else {
      // 9. Insert new record
      console.log('➕ Inserting new price record...');
      const newPriceData = convertCarrefourPricesToServerFormat(pricesData, ESeller.CARREFOUR);

      // Insert in Server
      yield call([pricesService, 'insertPrice'], newPriceData);

      // Insert in IndexDB
      yield call(pricesStorage.setPrice, newPriceData);

      console.log('✅ New price record inserted successfully in both Server and IndexDB');
    }

    console.log('✅ Carrefour prices update completed successfully');
  } catch (error) {
    console.error('❌ Error in updateCarrefourPricesSaga:', error);
    // You might want to dispatch an error action here
  }
}

// Updated confirmation dialog to include price changes
function* showPriceUpdateConfirmation({
  existingTotal,
  newTotal,
  date,
  seller,
  priceChanges,
}: {
  existingTotal: number;
  newTotal: number;
  date: string;
  seller: string;
  priceChanges: Array<{
    productId: string;
    productName: string;
    oldPrice: number | null;
    newPrice: number;
  }>;
}): Generator<any, boolean, any> {
  const changesMessage = formatPriceChanges(priceChanges);

  const message =
    `Price record for ${date} and ${seller} already exists in Server.\n\n` +
    `Existing total products: ${existingTotal}\n` +
    `New total products: ${newTotal}\n\n` +
    `${changesMessage}\n\n` +
    `Do you want to update the existing record?`;

  // Use window.confirm instead of just confirm to fix ESLint error
  const confirmed = window.confirm(message);

  return confirmed;
}

function* updateMercadonaPricesSaga(): Generator<any, void, any> {
  try {
    console.log('🔄 Starting Mercadona prices update...');

    // Use the singleton instance instead of creating a new client
    const pricesService = ServerPricesService.getInstance();

    // 1. Get current products from Redux store
    const currentState = yield select((state: any) => state.products);
    const currentProducts = currentState[ESeller.MERCADONA]?.[EProductsTypes.PRODUCT] || [];

    if (currentProducts.length === 0) {
      console.log('❌ No Mercadona products found in Redux store');
      return;
    }

    // 2. Extract date from first two products in YYYY-MM-DD format
    const firstProduct = currentProducts[0];
    const secondProduct = currentProducts[1];

    if (!firstProduct?.date || !secondProduct?.date) {
      console.log('❌ Products do not have date information');
      return;
    }

    // Use the first product's date as the reference date
    const formattedDate = formatDateToYYYYMMDD(firstProduct.date);
    console.log(`🔄 Using date: ${formattedDate}`);

    // 3. Check if seller-date combination exists in Server
    const existingPrices = yield call([pricesService, 'getPricesBySeller'], ESeller.MERCADONA);
    const existingPriceRecord = existingPrices.find(
      (price: any) => price.date === formattedDate && price.seller === ESeller.MERCADONA
    );

    // 4. Convert products to prices format: productId -> price
    const pricesData: { [productId: string]: number } = {};
    let totalProducts = 0;

    currentProducts.forEach((product: IProduct) => {
      if (product.id && product.price !== null && product.price !== undefined) {
        pricesData[product.id] = product.price;
        totalProducts++;
      }
    });

    console.log(`📊 Found ${totalProducts} products with prices`);

    if (existingPriceRecord) {
      // 5. Show confirmation dialog if combination exists
      console.log(`⚠️ Price record for ${formattedDate} already exists in Server`);

      const shouldUpdate = yield call(showPriceUpdateConfirmation, {
        existingTotal: existingPriceRecord.total_products,
        newTotal: totalProducts,
        date: formattedDate,
        seller: ESeller.MERCADONA,
        priceChanges: [], // No price changes to show since we're just uploading current prices
      });

      if (shouldUpdate) {
        // 6. Update existing record
        console.log('🔄 Updating existing price record...');
        const updatedPriceData: Omit<IPricesServer, 'created_at' | 'updated_at'> = {
          date: formattedDate,
          seller: ESeller.MERCADONA,
          total_products: totalProducts,
          prices: pricesData,
        };

        // Update in Server
        yield call(
          [pricesService, 'updatePrice'],
          formattedDate,
          ESeller.MERCADONA,
          updatedPriceData
        );

        // Update in IndexDB
        yield call(pricesStorage.updatePrice, formattedDate, ESeller.MERCADONA, updatedPriceData);

        console.log('✅ Price record updated successfully in both Server and IndexDB');
      } else {
        console.log('❌ Price update cancelled by user');
      }
    } else {
      // 7. Insert new record
      console.log('➕ Inserting new price record...');
      const newPriceData: Omit<IPricesServer, 'created_at' | 'updated_at'> = {
        date: formattedDate,
        seller: ESeller.MERCADONA,
        total_products: totalProducts,
        prices: pricesData,
      };

      // Insert in Server
      yield call([pricesService, 'insertPrice'], newPriceData);

      // Insert in IndexDB
      yield call(pricesStorage.setPrice, newPriceData);

      console.log('✅ New price record inserted successfully in both Server and IndexDB');
    }

    console.log('✅ Mercadona prices update completed successfully');
  } catch (error) {
    console.error('❌ Error in updateMercadonaPricesSaga:', error);
    // You might want to dispatch an error action here
  }
}

const catalogServiceFor = (seller: ESeller): ISellerService => {
  const service = SELLER_UPLOAD_CONFIGS[seller]?.serviceFactory();
  if (!service) {
    throw new Error(`No Hetzner catalog for seller ${seller}`);
  }
  return service;
};

const addProductOnServer = async (payload: IAddProductAction['payload']) => {
  const service = catalogServiceFor(payload.seller);
  await service.bulkUpsertProducts(convertProductsToServerFormat([payload.product]));
  if (payload.categoryId) {
    await service.createCategoryProduct({
      category_id: payload.categoryId,
      product_id: payload.product.id.toString(),
    });
  }
  return payload;
};

const removeProductOnServer = async (payload: IRemoveProductAction['payload']) => {
  const service = catalogServiceFor(payload.seller);
  try {
    await service.deleteProduct(payload.id);
  } catch (error) {
    if (!isNotFound(error)) {
      throw error;
    }
  }
  return payload;
};

const addCategoryOnServer = async (payload: IAddCategoryAction['payload']) => {
  const service = catalogServiceFor(payload.seller);
  await service.bulkUpsertCategories([
    {
      id: payload.id,
      name: payload.name,
      parent_id: payload.parentCategoryId,
      is_not_food: false,
      order_index: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]);
  return payload;
};

const updateCategoryOnServer = async (payload: IUpdateCategoryAction['payload']) => {
  const service = catalogServiceFor(payload.seller);
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (payload.updates.name !== undefined) {
    updates.name = payload.updates.name;
  }
  if (payload.updates.isNotFood !== undefined) {
    updates.is_not_food = payload.updates.isNotFood;
  }
  await service.updateCategory(payload.categoryId, updates);
  return payload;
};

function* persistSellerCatalogSaga(action: {
  payload?: { seller?: ESeller };
}): Generator<any, void, any> {
  try {
    const seller = action.payload?.seller;
    if (!seller) {
      return;
    }
    const currentState: IProductsState = yield select((state: IReduxStore) => state.products);
    const sellerData = currentState[seller];
    if (!sellerData) {
      return;
    }
    yield call(productsStorage.setSellerProducts, {
      type: EProductsActions.SET_SELLER_PRODUCTS,
      payload: {
        seller,
        [EProductsTypes.CATEGORY]: sellerData[EProductsTypes.CATEGORY],
        [EProductsTypes.PRODUCT]: sellerData[EProductsTypes.PRODUCT],
      },
    });
  } catch (error) {
    console.error('Error saving seller catalog to IndexedDB:', error);
  }
}

// Updated main sagas function that combines all sagas
export function* sagas(): Generator {
  yield takeEveryDefault(
    EProductsActions.GET_MERCADONA_PRODUCTS,
    getMercadonaProducts,
    updateSellerProductsAction
  );
  yield takeEveryDefault(
    EProductsActions.GET_MERCADONA_CATEGORY,
    getMercadonaCategory,
    updateMercadonaCategoryWithProductsAction
  );
  yield takeEveryDefault(
    EProductsActions.GET_MERCADONA_PRODUCT,
    getMercadonaProduct,
    updateProductSuccessAction
  );
  yield takeEveryDefault(
    EProductsActions.GET_CARREFOUR_PRODUCTS_FROM_JSON,
    getCarrefourProductsFromJSON,
    updateSellerProductsAction
  );

  yield takeEveryDefault(
    EProductsActions.UPDATE_PRODUCT,
    updateProduct,
    updateProductSuccessAction
  );

  yield takeEveryDefault(
    EProductsActions.SET_CATEGORY_IS_NOT_FOOD,
    setCategoryIsNotFoodInSaga,
    setCategoryIsNotFoodSuccessAction
  );

  // yield takeEvery(EProductsActions.SET_CATEGORY_IS_NOT_FOOD, setCategoryIsNotFoodInSaga);

  // yield takeEvery(EProductsActions.UPDATE_PRODUCT, updateProductActionSaga);

  yield takeEvery(EProductsActions.UPDATE_CARREFOUR_PRICES, updateCarrefourPricesSaga);
  yield takeEvery(EProductsActions.UPDATE_MERCADONA_PRICES, updateMercadonaPricesSaga);

  yield takeEvery(EProductsActions.GET_INITIAL_PRODUCTS, getInitialProductsSaga);

  yield takeEvery(EProductsActions.UPDATE_SELLER_PRODUCTS, updateProductsSaga);

  yield takeEvery(EProductsActions.SET_SELLER_PRODUCTS, setProductsSaga);
  yield takeEveryDefault(
    EProductsActions.ADD_PRODUCT,
    addProductOnServer,
    addProductSuccessAction
  );
  yield takeEveryDefault(
    EProductsActions.REMOVE_PRODUCT,
    removeProductOnServer,
    removeProductSuccessAction
  );
  yield takeEveryDefault(
    EProductsActions.ADD_CATEGORY,
    addCategoryOnServer,
    addCategorySuccessAction
  );
  yield takeEveryDefault(
    EProductsActions.UPDATE_CATEGORY,
    updateCategoryOnServer,
    updateCategorySuccessAction
  );
  yield takeEvery(EProductsActions.ADD_PRODUCT_SUCCESS, persistSellerCatalogSaga);
  yield takeEvery(EProductsActions.REMOVE_PRODUCT_SUCCESS, persistSellerCatalogSaga);
  yield takeEvery(EProductsActions.ADD_CATEGORY_SUCCESS, persistSellerCatalogSaga);
  yield takeEvery(EProductsActions.UPDATE_CATEGORY_SUCCESS, persistSellerCatalogSaga);
  yield takeEvery(EProductsActions.UPDATE_PRODUCT_SUCCESS, persistSellerCatalogSaga);
  yield takeEvery(EProductsActions.SET_CATEGORY_IS_NOT_FOOD_SUCCESS, persistSellerCatalogSaga);
  yield takeEvery(EProductsActions.UPDATE_CATEGORY_WITH_PRODUCTS, updateCategoryWithProductsSaga);
  yield takeEvery(EProductsActions.CONVERT_SIZE_FORMATS, convertSizeFormatsSaga);
  yield takeEvery(EProductsActions.RESET, resetProductsSaga);
  yield takeEvery(
    EProductsActions.UPLOAD_CARREFOUR_PRODUCTS_TO_SERVER,
    uploadCarrefourProductsToServerSaga
  );
  yield takeEvery(
    EProductsActions.UPLOAD_MERCADONA_PRODUCTS_TO_SERVER,
    uploadMercadonaProductsToServerSaga
  );
}
