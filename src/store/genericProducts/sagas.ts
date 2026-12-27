import { call, put, takeEvery, select } from 'redux-saga/effects';
import { delay } from 'redux-saga/effects';

import { cestaSmartDB } from '~/services/indexDB/indexDb';
import { markGenericCatalogReady, waitForSellerCatalogLoad } from '~/store/products/initialLoadGate';
import {
  catalogVersionChanged,
  loadCatalogVersions,
  rememberCatalogVersions,
} from '~/services/server/dataVersions';
import { IReduxStore } from '~/store';

import { IDatabaseGenericProductMatching } from '~/services/server/genericProducts/types';
import {
  IAddGenericCategoryAction,
  IUpdateGenericCategoryAction,
  IRemoveGenericCategoryAction,
  IAddGenericProductAction,
  IUpdateGenericProductAction,
  IRemoveGenericProductAction,
  IGenericProductsState,
  EGenericProductsActions,
} from './types';

import { EGenericProductsTypes } from '~/types/IGenericProduct';
import { IGenericProductCategory, IGenericProduct } from '~/types/IGenericProduct';

import { serverService } from '~/services/server/server-service';
import { Database } from '~/services/server/types';
import {
  addGenericProductSuccessAction,
  addGenericCategorySuccessAction,
  updateGenericCategorySuccessAction,
  removeGenericCategorySuccessAction,
  setGenericProductsAction,
  updateGenericProductSuccessAction,
} from './actions';
import { setError, setLoaded, setLoading, takeEveryDefault } from '../common/common';
import { ESizeFormat } from '~/types/ISizes';
import store from '~/store/store'; // Import the store instance
import { genericProductStorage } from '~/services/indexDB';
import { removeGenericProductSuccessAction } from './actions';
import {
  asNutrientAmounts,
  compactNutrientAmounts,
  withTotalDissolvedSolids,
} from '~/utils/nutrientAmounts';
import { asStorageCondition } from '~/utils/storageConditions';
import { toStoredImagePath } from '~/utils/imageUtils';

// Export the loadable type for common store
export type GenericProductsLoadableT = typeof EGenericProductsActions.UPLOAD_GENERIC_PRODUCTS;

export const uploadGenericProductsToServerAction =
  (): IUploadGenericProductsToServerAction => ({
    type: EGenericProductsActions.UPLOAD_GENERIC_PRODUCTS,
  });

export interface IUploadGenericProductsToServerAction {
  type: typeof EGenericProductsActions.UPLOAD_GENERIC_PRODUCTS;
  [key: string]: any;
}

const addGenericCategoryInSaga = async (payload: IAddGenericCategoryAction['payload']) => {
  // Wait for the next tick to ensure state is updated
  await delay(0);

  // Ensure database is initialized before using it
  await cestaSmartDB.init();

  // Get current state to save general products data to IndexedDB
  const currentState: IGenericProductsState = store.getState().genericProducts;

  // Extract general products data - create immutable copies to avoid state mutation
  const genericProducts = currentState[EGenericProductsTypes.PRODUCT].map(product => ({
    ...product,
    matchingProducts: product.matchingProducts ? [...product.matchingProducts] : undefined,
  }));
  const genericCategories = currentState[EGenericProductsTypes.CATEGORY].map(category => ({
    ...category,
    genericProductIds: category.genericProductIds ? [...category.genericProductIds] : [],
  }));
  const categoriesToSave = [
    ...genericCategories.filter(category => category.id !== payload.id),
    {
      id: payload.id,
      name: payload.name,
      nameEn: payload.nameEn,
      genericProductIds: [] as string[],
    },
  ];

  // ADD THIS: Create category in Server
  const genericProductsService = serverService.genericProducts;

  const serverCategory = {
    id: payload.id,
    name: payload.name,
    name_en: payload.nameEn,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  await genericProductsService.createCategory(serverCategory);
  console.log(`✅ Generic category "${payload.name}" saved to Server`);

  await cestaSmartDB.setGenericProducts(genericProducts, categoriesToSave);

  // Return the payload so it can be passed to the success action
  return payload;
};

const updateGenericCategoryInSaga = async (payload: IUpdateGenericCategoryAction['payload']) => {
  if (payload.updates.name) {
    // Wait for the next tick to ensure state is updated
    await delay(0);

    // Get current state to save general products data to IndexedDB
    const currentState: IGenericProductsState = store.getState().genericProducts;

    // Extract general products data - create immutable copies to avoid state mutation
    const genericProducts = currentState[EGenericProductsTypes.PRODUCT].map(product => ({
      ...product,
      matchingProducts: product.matchingProducts ? [...product.matchingProducts] : undefined,
    }));
    const genericCategories = currentState[EGenericProductsTypes.CATEGORY].map(category => ({
      ...category,
      genericProductIds: category.genericProductIds ? [...category.genericProductIds] : [],
    }));

    // ADD THIS: Update category in Server
    const genericProductsService = serverService.genericProducts;

    await genericProductsService.updateCategory(payload.categoryId, {
      name: payload.updates.name,
      name_en: payload.updates.nameEn,
      updated_at: new Date().toISOString(),
    });
    console.log(`✅ Generic category "${payload.updates.name}" updated in Server`);

    // FIX: Update the category in the local state before saving to IndexedDB
    // Create immutable copy to avoid state mutation
    const updatedCategories = genericCategories.map(category =>
      category.id === payload.categoryId
        ? {
            ...category,
            ...payload.updates,
            // Ensure genericProducts array is also immutable
            genericProductIds: category.genericProductIds ? [...category.genericProductIds] : [],
          }
        : category
    );

    await cestaSmartDB.setGenericProducts(genericProducts, updatedCategories);
    return payload;
  }
};

const removeGenericCategoryInSaga = async (payload: IRemoveGenericCategoryAction['payload']) => {
  console.log(`=== Starting Generic Category removal saga for ID: ${payload.categoryId} ===`);

  // Wait for the next tick to ensure state is updated
  await delay(0);

  // Ensure database is initialized before using it
  await cestaSmartDB.init();

  // Get current state to access the category and its products - create immutable copies
  const currentState: IGenericProductsState = store.getState().genericProducts;
  const immutableCategories = currentState[EGenericProductsTypes.CATEGORY].map(category => ({
    ...category,
    genericProductIds: category.genericProductIds ? [...category.genericProductIds] : [],
  }));
  const categoryToRemove = immutableCategories.find(cat => cat.id === payload.categoryId);

  if (!categoryToRemove) {
    throw new Error(`Category with ID ${payload.categoryId} not found`);
  }

  // Create Server client and service
  const genericProductsService = serverService.genericProducts;

  // Step 1: Remove all category-product relationships from Server
  console.log('Removing category-product relationships from Server...');
  const categoryProducts = await genericProductsService.getCategoryProducts();
  const relationshipsToRemove = categoryProducts.filter(
    rel => rel.category_id === payload.categoryId
  );

  if (relationshipsToRemove.length > 0) {
    console.log(`Found ${relationshipsToRemove.length} category-product relationships to remove`);

    for (const relationship of relationshipsToRemove) {
      await genericProductsService.deleteCategoryProduct(
        relationship.category_id,
        relationship.product_id
      );
    }
    console.log('Successfully removed all category-product relationships from Server');
  }

  // Step 2: Remove the category from Server
  console.log('Removing category from Server...');
  await genericProductsService.deleteCategory(payload.categoryId);
  console.log('Successfully removed category from Server');

  // Step 3: Update IndexedDB by removing the category
  console.log('Updating IndexedDB...');
  // Create immutable copies to avoid state mutation
  const updatedCategories = currentState[EGenericProductsTypes.CATEGORY]
    .filter(cat => cat.id !== payload.categoryId)
    .map(category => ({
      ...category,
      genericProductIds: category.genericProductIds ? [...category.genericProductIds] : [],
    }));

  // Also ensure products are immutable
  const immutableProducts = currentState[EGenericProductsTypes.PRODUCT].map(product => ({
    ...product,
    matchingProducts: product.matchingProducts ? [...product.matchingProducts] : undefined,
  }));

  await cestaSmartDB.setGenericProducts(immutableProducts, updatedCategories);
  console.log('Successfully updated IndexedDB');

  console.log(
    `=== Successfully completed Generic Category removal for ID: ${payload.categoryId} ===`
  );

  return payload;
};

const addGenericProductInSaga = async (payload: IAddGenericProductAction['payload']) => {
  // Get current state and create immutable copies to avoid state mutation
  const currentState: IGenericProductsState = store.getState().genericProducts;
  const { categoryId, product } = payload;

  // Step 1: Create generic product in Server
  const genericProductsService = serverService.genericProducts;

  // Convert to Server format
  const serverProduct = {
    id: product.id,
    name: product.name,
    description: product.description || undefined,
    name_en: product.nameEn || undefined,
    description_en: product.descriptionEn || undefined,
    size_format: product.sizeFormat || ESizeFormat.G,
    weight_per_unit:
      product.sizeFormat === ESizeFormat.UD || product.sizeFormat === ESizeFormat.G
        ? product.weightPerUnit
        : null,
    weight_per_100ml:
      product.sizeFormat === ESizeFormat.ML || product.sizeFormat === ESizeFormat.G
        ? product.weightPer100ml
        : null,
    image: product.image || undefined,
    thumbnail: product.thumbnail || undefined,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),

    calories: product.calories,
    protein: product.protein,
    fat: product.fat,
    carbohydrates: product.carbohydrates,
    salt: product.salt,
    sugar: product.sugar,
    fiber: product.fiber,
    saturated_fat: product.saturatedFat,
    monounsaturated_fat: product.monounsaturatedFat,
    polyunsaturated_fat: product.polyunsaturatedFat,
    cholesterol: product.cholesterol,
    water: product.water,
    vitamins: compactNutrientAmounts(product.vitamins),
    minerals: compactNutrientAmounts(product.minerals),
    otherElements: compactNutrientAmounts(product.otherElements),
    nutri_score: product.nutriScore,
    total_dissolved_solids: product.totalDissolvedSolids,
    allergens: product.allergens,
    storage_conditions: product.storageConditions,
    rate: product.rate,
  };

  // Save product to Server
  await genericProductsService.createProduct(serverProduct);
  console.log(`✅ Generic product "${product.name}" saved to Server`);

  // Step 2: Create matching products in Server if they exist
  if (product.matchingProducts && product.matchingProducts.length > 0) {
    console.log(`📦 Processing ${product.matchingProducts.length} matching products...`);

    for (const matchingProduct of product.matchingProducts) {
      const matchingData = {
        generic_product_id: payload.product.id,
        seller: matchingProduct.seller,
        seller_product_id: matchingProduct.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await genericProductsService.createProductMatching(matchingData);
    }

    console.log(`✅ ${product.matchingProducts.length} matching products saved to Server`);
  }

  // Step 3: Create category relationships in Server if the product has categories
  if (categoryId) {
    console.log(`🏷️ Adding product ${product.id} to category: ${categoryId}`);

    // Get the current category - CREATE A DEEP COPY to avoid mutation
    const currentCategory = currentState[EGenericProductsTypes.CATEGORY].find(
      cat => cat.id === categoryId
    );

    if (currentCategory) {
      // Create a deep copy of the category to avoid mutating the original state
      const categoryCopy = {
        ...currentCategory,
        genericProductIds: [...(currentCategory.genericProductIds || [])],
      };

      // Update the category in Server
      await genericProductsService.updateCategory(categoryId, {
        name: categoryCopy.name,
        updated_at: new Date().toISOString(),
      });

      console.log(`✅ Category ${payload.categoryId} updated with product ${payload.product.id}`);
    }

    // Create the category-product relationship in Server
    const relationshipData = {
      category_id: payload.categoryId,
      product_id: payload.product.id,
    };

    await genericProductsService.createCategoryProduct(relationshipData);
    console.log(`✅ Category-product relationship created in Server`);
  }

  // Step 4: Save to IndexedDB
  console.log('💾 Creating generic product in IndexedDB:', product.id);

  // First, save the new product to IndexDB
  await genericProductStorage.setGenericProduct(product);
  console.log('✅ Generic product created in IndexedDB:', product.id);

  // Then, update the category in IndexDB to include the new product ID
  if (categoryId) {
    // Get a fresh copy of the current state to avoid mutation
    const freshState: IGenericProductsState = store.getState().genericProducts;
    const currentCategory = freshState[EGenericProductsTypes.CATEGORY].find(
      cat => cat.id === categoryId
    );

    if (currentCategory) {
      // Create updated category with the new product ID - ensure deep copy and immutability
      const updatedCategory = {
        ...currentCategory,
        genericProductIds: [...(currentCategory.genericProductIds || []), product.id],
      };

      // Update the category in IndexDB
      await cestaSmartDB.put('generic_categories', updatedCategory);
      console.log('✅ Category updated in IndexedDB with new product ID');
    }
  }

  console.log('✅ Generic product creation completed successfully');

  return payload;
};

const updateGenericProductInSaga = async (payload: IUpdateGenericProductAction['payload']) => {
  console.log(`=== Starting Generic Product update saga for ID: ${payload.productId} ===`);

  const { productId, updates } = payload;

  // Get current state to access the existing product - create immutable copies
  const currentState: IGenericProductsState = store.getState().genericProducts;
  const immutableProducts = currentState[EGenericProductsTypes.PRODUCT].map(product => ({
    ...product,
    matchingProducts: product.matchingProducts ? [...product.matchingProducts] : undefined,
  }));
  const existingProduct = immutableProducts.find(product => product.id === productId);

  if (!existingProduct) {
    throw new Error(`Product with ID ${productId} not found`);
  }

  // Create Server client and service
  const genericProductsService = serverService.genericProducts;

  // Step 1: Update generic product in Server
  const serverUpdates: Database['public']['Tables']['generic_products']['Update'] = {
    name: updates.name,
    description: updates.description,
    name_en: updates.nameEn,
    description_en: updates.descriptionEn,
    size_format: updates.sizeFormat,
    weight_per_unit:
      updates.sizeFormat === undefined && updates.weightPerUnit === undefined
        ? undefined
        : updates.sizeFormat !== undefined &&
            updates.sizeFormat !== ESizeFormat.UD &&
            updates.sizeFormat !== ESizeFormat.G
          ? null
          : updates.weightPerUnit,
    weight_per_100ml:
      updates.sizeFormat === undefined && updates.weightPer100ml === undefined
        ? undefined
        : updates.sizeFormat !== undefined &&
            updates.sizeFormat !== ESizeFormat.ML &&
            updates.sizeFormat !== ESizeFormat.G
          ? null
          : updates.weightPer100ml,
    image: updates.image,
    thumbnail: updates.thumbnail,
    updated_at: new Date().toISOString(),
    calories: updates.calories,
    protein: updates.protein,
    fat: updates.fat,
    carbohydrates: updates.carbohydrates,
    salt: updates.salt,
    sugar: updates.sugar,
    fiber: updates.fiber,
    saturated_fat: updates.saturatedFat,
    monounsaturated_fat: updates.monounsaturatedFat,
    polyunsaturated_fat: updates.polyunsaturatedFat,
    cholesterol: updates.cholesterol,
    water: updates.water,
    vitamins:
      updates.vitamins === undefined ? undefined : compactNutrientAmounts(updates.vitamins),
    minerals:
      updates.minerals === undefined ? undefined : compactNutrientAmounts(updates.minerals),
    otherElements:
      updates.otherElements === undefined
        ? undefined
        : compactNutrientAmounts(updates.otherElements),
    nutri_score: updates.nutriScore,
    total_dissolved_solids: updates.totalDissolvedSolids,
    allergens: updates.allergens,
    storage_conditions: updates.storageConditions,
    rate: updates.rate,
  };

  // Remove undefined values
  Object.keys(serverUpdates).forEach(key => {
    if (serverUpdates[key as keyof typeof serverUpdates] === undefined) {
      delete serverUpdates[key as keyof typeof serverUpdates];
    }
  });

  await genericProductsService.updateProduct(productId, serverUpdates);
  console.log('✅ Generic product updated in Server');

  // Step 2: Handle matching products updates if they exist
  if (updates.matchingProducts !== undefined) {
    console.log('Processing matching products updates...');

    // Get existing matching products from Server
    const existingMatchingRecords = await genericProductsService.getProductMatching();
    const currentMatchingRecords = existingMatchingRecords.filter(
      record => record.generic_product_id === productId
    );

    // Create sets for efficient comparison
    const newMatchingSet = new Set(updates.matchingProducts.map(mp => `${mp.seller}:${mp.id}`));
    const currentMatchingSet = new Set(
      currentMatchingRecords.map(record => `${record.seller}:${record.seller_product_id}`)
    );

    // Find records to delete (in current but not in new)
    const recordsToDelete = currentMatchingRecords.filter(
      record => !newMatchingSet.has(`${record.seller}:${record.seller_product_id}`)
    );

    // Find records to create (in new but not in current)
    const recordsToCreate = updates.matchingProducts.filter(
      mp => !currentMatchingSet.has(`${mp.seller}:${mp.id}`)
    );

    // Delete removed matching products
    for (const record of recordsToDelete) {
      console.log(`Deleting matching product: ${record.seller}:${record.seller_product_id}`);
      await genericProductsService.deleteProductMatching(
        record.generic_product_id,
        record.seller,
        record.seller_product_id
      );
    }

    // Create new matching products
    for (const matchingProduct of recordsToCreate) {
      console.log(`Creating matching product: ${matchingProduct.seller}:${matchingProduct.id}`);
      const matchingData = {
        generic_product_id: productId,
        seller: matchingProduct.seller,
        seller_product_id: matchingProduct.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await genericProductsService.createProductMatching(matchingData);
    }

    console.log(
      `✅ Matching products updated: ${recordsToDelete.length} deleted, ${recordsToCreate.length} created`
    );
  }

  // Step 3: Update product in IndexDB
  console.log('Updating generic product in IndexDB...');
  const updatedProduct = { ...existingProduct, ...updates };
  await genericProductStorage.setGenericProduct(updatedProduct);
  console.log('✅ Generic product updated in IndexDB');

  // Step 4: Update state in IndexDB
  console.log('Updating IndexDB state...');
  // Create immutable copies to avoid state mutation
  const updatedProducts = immutableProducts.map(product =>
    product.id === productId
      ? {
          ...product,
          ...updates,
          // Ensure matchingProducts array is also immutable if it exists
          matchingProducts:
            updates.matchingProducts ||
            (product.matchingProducts ? [...product.matchingProducts] : undefined),
        }
      : product
  );

  // Also ensure categories are immutable
  const immutableCategories = currentState[EGenericProductsTypes.CATEGORY].map(category => ({
    ...category,
    genericProductIds: category.genericProductIds ? [...category.genericProductIds] : [],
  }));

  await cestaSmartDB.setGenericProducts(updatedProducts, immutableCategories);
  console.log('✅ IndexDB state updated');

  console.log(`=== Successfully completed Generic Product update for ID: ${productId} ===`);

  return payload;
};

const removeGenericProductInSaga = async (id: IRemoveGenericProductAction['payload']) => {
  console.log(`=== Starting Generic Product removal saga for ID: ${id.productId} ===`);

  // Create Server client and service
  const genericProductsService = serverService.genericProducts;

  // 1. Remove all generic product matching records (seller product associations)
  console.log('Removing generic product matching records...');
  const matchingRecords = await genericProductsService.getProductMatching();
  const recordsToRemove = matchingRecords.filter(
    record => record.generic_product_id === id.productId
  );

  if (recordsToRemove.length > 0) {
    console.log(`Found ${recordsToRemove.length} matching records to remove`);

    for (const record of recordsToRemove) {
      await genericProductsService.deleteProductMatching(
        record.generic_product_id,
        record.seller,
        record.seller_product_id
      );
    }
    console.log('Successfully removed all generic product matching records');
  }

  // 2. Remove all category-product relationships
  console.log('Removing category-product relationships...');
  const categoryProducts = await genericProductsService.getCategoryProducts();
  const relationshipsToRemove = categoryProducts.filter(rel => rel.product_id === id.productId);

  if (relationshipsToRemove.length > 0) {
    console.log(`Found ${relationshipsToRemove.length} category-product relationships to remove`);

    for (const record of relationshipsToRemove) {
      await genericProductsService.deleteCategoryProduct(record.category_id, record.product_id);
    }
    console.log('Successfully removed all category-product relationships');
  }

  // 3. Finally, remove the generic product itself
  console.log('Removing generic product...');
  await genericProductsService.deleteProduct(id.productId);
  console.log('Successfully removed generic product');

  console.log(`=== Successfully completed Generic Product removal for ID: ${id.productId} ===`);

  // Return the payload so takeEveryDefault can dispatch the success action
  return id;
};

function* uploadGenericProductsToServerSaga(): Generator<any, void, any> {
  try {
    console.log('=== Starting Generic Products upload saga ===');

    // Get current state and create immutable copies
    const currentState: IGenericProductsState = yield select(
      (state: IReduxStore) => state.genericProducts
    );
    const categories: IGenericProductCategory[] = (
      currentState[EGenericProductsTypes.CATEGORY] || []
    ).map(category => ({
      ...category,
      genericProductIds: category.genericProductIds ? [...category.genericProductIds] : [],
    }));
    let products: IGenericProduct[] = (currentState[EGenericProductsTypes.PRODUCT] || []).map(
      product => ({
        ...product,
        matchingProducts: product.matchingProducts ? [...product.matchingProducts] : undefined,
      })
    );

    if (products.length === 0) {
      const localGenericProducts: { products: IGenericProduct[]; categories: IGenericProductCategory[] } =
        yield call([cestaSmartDB, 'getGenericProducts']);
      if (localGenericProducts.products.length > 0) {
        products = localGenericProducts.products;
        if (localGenericProducts.categories.length > 0) {
          categories.splice(0, categories.length, ...localGenericProducts.categories);
        }
      }
    }

    if (categories.length === 0 && products.length === 0) {
      console.warn('No generic categories or products to upload');
      return;
    }

    // Create Server client and service
    const genericProductsService = serverService.genericProducts;

    // Upload categories first (if any)
    let uploadedCategoryIds: Set<string> = new Set();
    if (categories.length > 0) {
      try {
        console.log(`Uploading ${categories.length} generic categories...`);

        // Convert categories to Server format
        const serverCategories = categories.map((category: IGenericProductCategory) => ({
          id: category.id,
          name: category.name,
          name_en: category.nameEn,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));

        const uploadedCategories = yield call(async () => {
          return await genericProductsService.bulkCreateCategories(serverCategories);
        });

        console.log(`Successfully uploaded ${uploadedCategories.length} generic categories`);

        // Store uploaded category IDs for reference
        uploadedCategories.forEach((cat: any) => uploadedCategoryIds.add(cat.id));
      } catch (error) {
        console.error('Error uploading generic categories to Server:', error);
        return;
      }
    }

    // Upload products (if any)
    if (products.length > 0) {
      try {
        console.log(`Uploading ${products.length} generic products...`);

        // Convert products to Server format
        const serverProducts = products.map((product: IGenericProduct) => ({
          id: product.id,
          name: product.name,
          size_format: product.sizeFormat || 'default', // Add required size_format
          weight_per_unit:
            product.sizeFormat === ESizeFormat.UD || product.sizeFormat === ESizeFormat.G
              ? product.weightPerUnit
              : null,
          weight_per_100ml:
            product.sizeFormat === ESizeFormat.ML || product.sizeFormat === ESizeFormat.G
              ? product.weightPer100ml
              : null,
          description: product.description || undefined,
          name_en: product.nameEn || undefined,
          description_en: product.descriptionEn || undefined,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),

          calories: product.calories,
          protein: product.protein,
          fat: product.fat,
          carbohydrates: product.carbohydrates,
          salt: product.salt,
          sugar: product.sugar,
          fiber: product.fiber,
          saturated_fat: product.saturatedFat,
          monounsaturated_fat: product.monounsaturatedFat,
          polyunsaturated_fat: product.polyunsaturatedFat,
          cholesterol: product.cholesterol,
          water: product.water,
          vitamins: compactNutrientAmounts(product.vitamins),
          minerals: compactNutrientAmounts(product.minerals),
          otherElements: compactNutrientAmounts(product.otherElements),
          nutri_score: product.nutriScore,
          total_dissolved_solids: product.totalDissolvedSolids,
          allergens: product.allergens,
          storage_conditions: product.storageConditions,
          rate: product.rate,
        }));

        const uploadedProducts = yield call(async () => {
          return await genericProductsService.bulkCreateProducts(serverProducts);
        });

        console.log(`Successfully uploaded ${uploadedProducts.length} generic products`);
      } catch (error) {
        console.error('Error uploading generic products to Server:', error);
        return;
      }
    }

    // Upload matching products (if any)
    if (products.length > 0) {
      try {
        // First, get existing matching products to check for updates
        const existingMatchingProducts: IDatabaseGenericProductMatching['Row'][] = yield call(
          async () => {
            return await genericProductsService.getProductMatching();
          }
        );

        const existingMatchingMap = new Map(
          existingMatchingProducts.map((match: IDatabaseGenericProductMatching['Row']) => [
            `${match.generic_product_id}_${match.seller}_${match.seller_product_id}`,
            match,
          ])
        );

        const matchingProductsToProcess = [];
        for (const product of products) {
          if (product.matchingProducts && product.matchingProducts.length > 0) {
            for (const matchingProduct of product.matchingProducts) {
              const matchingKey = `${product.id}_${matchingProduct.seller}_${matchingProduct.id}`;
              const existingMatch = existingMatchingMap.get(matchingKey);

              if (existingMatch) {
                // Update existing matching product
                matchingProductsToProcess.push({
                  type: 'update',
                  data: {
                    // Remove the id field - it doesn't exist in the schema
                    generic_product_id: product.id,
                    seller: matchingProduct.seller,
                    seller_product_id: matchingProduct.id,
                    created_at: existingMatch.created_at,
                    updated_at: new Date().toISOString(),
                  },
                  existing: existingMatch,
                });
              } else {
                // Create new matching product
                matchingProductsToProcess.push({
                  type: 'create',
                  data: {
                    // Remove the id field - it doesn't exist in the schema
                    generic_product_id: product.id,
                    seller: matchingProduct.seller,
                    seller_product_id: matchingProduct.id,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                  },
                });
              }
            }
          }
        }

        if (matchingProductsToProcess.length > 0) {
          for (const matchingProduct of matchingProductsToProcess) {
            yield call(async () => {
              if (matchingProduct.type === 'update') {
                return await genericProductsService.updateProductMatching(
                  matchingProduct.data.generic_product_id,
                  matchingProduct.data.seller,
                  matchingProduct.data.seller_product_id,
                  { updated_at: matchingProduct.data.updated_at }
                );
              } else {
                return await genericProductsService.createProductMatching(matchingProduct.data);
              }
            });
          }
        }
      } catch (error) {
        console.error('Error processing matching products:', error);
      }
    }

    // Create category-product relationships if both exist
    if (categories.length > 0 && products.length > 0) {
      try {
        console.log('Creating category-product relationships...');

        // First, get existing relationships to avoid duplicates
        const existingRelationships = yield call(async () => {
          return await genericProductsService.getCategoryProducts();
        });

        const existingRelationshipKeys = new Set(
          existingRelationships.map((rel: any) => `${rel.category_id}_${rel.product_id}`)
        );

        const relationships = [];
        for (const category of categories) {
          if (category.genericProductIds && category.genericProductIds.length > 0) {
            for (const productId of category.genericProductIds) {
              const relationshipKey = `${category.id}_${productId}`;

              // Only create if relationship doesn't already exist
              if (!existingRelationshipKeys.has(relationshipKey)) {
                relationships.push({
                  category_id: category.id,
                  product_id: productId,
                });
              } else {
                console.log(`Relationship ${relationshipKey} already exists, skipping...`);
              }
            }
          }
        }

        if (relationships.length > 0) {
          for (const relationship of relationships) {
            yield call(async () => {
              return await genericProductsService.createCategoryProduct(relationship);
            });
          }
          console.log(
            `Successfully created ${relationships.length} new category-product relationships`
          );
        } else {
          console.log('All category-product relationships already exist');
        }
      } catch (error) {
        console.error('Error creating category-product relationships:', error);
      }
    }

    console.log('Generic Products data upload to Server completed');
  } catch (error) {
    console.error('Error in uploadGenericProductsToServerSaga:', error);
  }
}

function* setGenericProductsSaga(action: {
  payload?: { products?: IGenericProduct[]; categories?: IGenericProductCategory[] };
}): Generator<any, void, any> {
  try {
    const products = action.payload?.products || [];
    const categories = action.payload?.categories || [];
    if (products.length === 0 && categories.length === 0) {
      return;
    }
    // Categories can arrive before products. Saving that partial catalog would
    // clear the stored generic products.
    if (products.length === 0) {
      return;
    }
    yield call([cestaSmartDB, 'setGenericProducts'], products, categories);
  } catch (error) {
    console.error('Error saving generic products:', error);
  }
}

function* resetGenericProductsSaga(): Generator<any, void, any> {
  try {
    // Reset general products in IndexedDB
    yield call(cestaSmartDB.setGenericProducts.bind(cestaSmartDB), [], []); // TODO: add this back in
  } catch (error) {
    console.error('Error resetting general products:', error);
  }
}

function mergeGenericCatalog({
  localCategories,
  localProducts,
  serverCategories,
  serverProducts,
  serverLinks,
  serverMatching,
  linksLoaded,
}: {
  localCategories: IGenericProductCategory[];
  localProducts: IGenericProduct[];
  serverCategories: any[] | null;
  serverProducts: any[] | null;
  serverLinks: any[];
  serverMatching: any[];
  linksLoaded: boolean;
}): { categories: IGenericProductCategory[]; products: IGenericProduct[] } {
  const convertedCategories = serverCategories
    ? convertServerGenericCategoriesToStoreFormat(serverCategories, serverLinks)
    : [];
  const convertedProducts = serverProducts
    ? convertServerGenericProductsToStoreFormat(serverProducts, serverLinks, serverMatching)
    : [];

  const localById = new Map(localCategories.map(category => [category.id, category]));
  const mergedFromServer = convertedCategories.map(category => {
    const previous = localById.get(category.id);
    const localIds = previous?.genericProductIds || [];
    const serverIds = category.genericProductIds || [];
    return {
      ...previous,
      ...category,
      genericProductIds: linksLoaded ? serverIds : localIds.length > 0 ? localIds : serverIds,
    };
  });
  const serverIds = new Set(mergedFromServer.map(category => category.id));
  const mergedCategories =
    convertedCategories.length > 0
      ? [...mergedFromServer, ...localCategories.filter(category => !serverIds.has(category.id))]
      : localCategories;

  const existingProductMap = new Map<string, IGenericProduct>();
  localProducts.forEach(product => existingProductMap.set(product.id, product));

  const isEmpty = (value: unknown) =>
    value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

  convertedProducts.forEach((serverProduct: IGenericProduct) => {
    const existing = existingProductMap.get(serverProduct.id);

    if (!existing) {
      existingProductMap.set(serverProduct.id, {
        ...serverProduct,
        matchingProducts: serverProduct.matchingProducts || undefined,
      });
      return;
    }

    const merged: IGenericProduct = { ...existing };
    const fieldsToBackfill: (keyof IGenericProduct)[] = [
      'name',
      'nameEn',
      'description',
      'descriptionEn',
      'sizeFormat',
      'weightPerUnit',
      'weightPer100ml',
      'image',
      'thumbnail',
      'calories',
      'protein',
      'fat',
      'carbohydrates',
      'salt',
      'sugar',
      'fiber',
      'saturatedFat',
      'monounsaturatedFat',
      'polyunsaturatedFat',
      'cholesterol',
      'water',
      'nutriScore',
      'totalDissolvedSolids',
      'allergens',
      'storageConditions',
      'rate',
    ];

    fieldsToBackfill.forEach(key => {
      const remoteValue = serverProduct[key];
      if (!isEmpty(remoteValue)) {
        (merged as IGenericProduct)[key] = remoteValue as never;
      }
    });

    merged.vitamins = asNutrientAmounts(serverProduct.vitamins);
    merged.minerals = asNutrientAmounts(serverProduct.minerals);
    merged.otherElements = withTotalDissolvedSolids(
      serverProduct.otherElements,
      serverProduct.totalDissolvedSolids,
    );

    const remoteMatching = serverProduct.matchingProducts;
    if (Array.isArray(remoteMatching)) {
      merged.matchingProducts = [...remoteMatching];
    }

    existingProductMap.set(serverProduct.id, merged);
  });

  return {
    categories: mergedCategories,
    products: Array.from(existingProductMap.values()),
  };
}

function* getInitialGenericProductsSaga(): Generator<any, void, any> {
  const actionType = EGenericProductsActions.GET_INITIAL_GENERIC_PRODUCTS;

  yield put(setLoading({ actionType }));
  try {
    console.log('🔄 Step 1: Loading genericProducts and categories from IndexedDB...');

    const indexedDBData = yield call([cestaSmartDB, 'getGenericProducts']);
    const baselineCategories: IGenericProductCategory[] = (indexedDBData?.categories || []).map(
      (category: IGenericProductCategory) => ({
        ...category,
        genericProductIds: category.genericProductIds ? [...category.genericProductIds] : [],
      })
    );
    const baselineProducts: IGenericProduct[] = (indexedDBData?.products || []).map(
      (product: IGenericProduct) => ({
        ...product,
        matchingProducts: product.matchingProducts ? [...product.matchingProducts] : undefined,
      })
    );

    if (baselineProducts.length > 0 || baselineCategories.length > 0) {
      console.log(
        ` IndexedDB: ${baselineProducts.length} products, ${baselineCategories.length} categories`
      );

      yield put(
        setGenericProductsAction({
          products: baselineProducts,
          categories: baselineCategories,
        })
      );
    }

    console.log('🔄 Step 2: Loading generic categories and products from Server as each response arrives...');

    // Seller catalogs go first. A hung generic download used to occupy the Hetzner
    // queue, so Mercadona and Carrefour requests never left the browser.
    yield call(waitForSellerCatalogLoad);
    yield call(loadCatalogVersions);

    const genericProductsService = serverService.genericProducts;
    const downloadLinks = catalogVersionChanged(
      'genericProducts.categoryProducts',
      baselineCategories.length > 0
    );
    const downloadMatching = catalogVersionChanged(
      'genericProducts.productMatching',
      baselineProducts.length > 0
    );
    const downloadCategories =
      catalogVersionChanged('genericProducts.categories', baselineCategories.length > 0) ||
      downloadLinks;
    const downloadProducts =
      catalogVersionChanged('genericProducts.products', baselineProducts.length > 0) ||
      downloadMatching;

    if (!downloadCategories && !downloadProducts && !downloadLinks && !downloadMatching) {
      console.log('✅ Generic catalog version matches local data');
      markGenericCatalogReady();
      yield put(setLoaded({ actionType }));
      return;
    }
    let serverCategories: any[] | null = null;
    let serverProducts: any[] | null = null;
    let serverLinks: any[] = [];
    let serverMatching: any[] = [];
    let linksLoaded = false;

    const publishServerCatalog = function* (): Generator<any, void, any> {
      const merged = mergeGenericCatalog({
        localCategories: baselineCategories,
        localProducts: baselineProducts,
        serverCategories,
        serverProducts,
        serverLinks,
        serverMatching,
        linksLoaded,
      });

      yield put(
        setGenericProductsAction({
          products: merged.products,
          categories: merged.categories,
        })
      );
    };

    const readCatalog = function* (read: () => Promise<any>): Generator<any, any, any> {
      let lastError: unknown;
      for (let attempt = 0; attempt < 4; attempt += 1) {
        try {
          if (attempt > 0) {
            yield delay(2000);
          }
          return yield call(read);
        } catch (error) {
          lastError = error;
          console.error(`❌ Generic catalog read failed (${attempt + 1}/4):`, error);
        }
      }
      throw lastError;
    };

    const remembered: string[] = [];

    try {
      if (downloadCategories) {
        serverCategories = yield call(readCatalog, () => genericProductsService.getCategories());
        yield call(publishServerCatalog);
        remembered.push('genericProducts.categories');
      }
    } catch (error) {
      console.error('❌ Error loading generic categories from Server:', error);
    }

    try {
      if (downloadProducts) {
        serverProducts = yield call(readCatalog, () => genericProductsService.getProducts());
        yield call(publishServerCatalog);
        remembered.push('genericProducts.products');
      }
    } catch (error) {
      console.error('❌ Error loading generic products from Server:', error);
    }

    // Generic products are on screen. Matching can finish afterwards.
    markGenericCatalogReady();

    try {
      if (downloadLinks) {
        serverLinks = yield call(readCatalog, () => genericProductsService.getCategoryProducts());
        linksLoaded = true;
        yield call(publishServerCatalog);
        remembered.push('genericProducts.categoryProducts');
      }
    } catch (error) {
      console.error('❌ Error loading generic category links from Server:', error);
    }

    try {
      if (downloadMatching) {
        serverMatching = yield call(readCatalog, () => genericProductsService.getProductMatching());
        yield call(publishServerCatalog);
        remembered.push('genericProducts.productMatching');
      }
    } catch (error) {
      console.error('❌ Error loading generic product matching from Server:', error);
    }

    yield call(rememberCatalogVersions, remembered);

    console.log('✅ Initial generic products loading completed successfully');
  } catch (error) {
    console.error('❌ Error in getInitialGenericProductsSaga:', error);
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
    markGenericCatalogReady();
    yield put(setLoaded({ actionType }));
  }
}

// Helper function to convert Server generic categories to store format
function convertServerGenericCategoriesToStoreFormat(
  serverCategories: any[],
  serverCategoryProducts: any[]
) {
  return serverCategories.map(cat => {
    // Find all relationships for this category
    const categoryRelationships = serverCategoryProducts.filter(
      (rel: any) => rel.category_id === cat.id
    );

    // Extract product IDs from relationships
    const productIds = categoryRelationships.map((rel: any) => rel.product_id);

    return {
      id: cat.id,
      name: cat.name,
      nameEn: cat.name_en || undefined,
      genericProductIds: productIds,
      isNotFood: false, // Default value since it's not in Server schema
    };
  });
}

// Update the helper function to accept and process matching products
function convertServerGenericProductsToStoreFormat(
  serverProducts: any[],
  serverCategoryProducts: any[],
  serverProductMatching: any[] // Add this parameter
) {
  return serverProducts.map(product => {
    // Find all relationships for this product // TODO: add this back in
    // const productRelationships = serverCategoryProducts.filter(
    //   (rel: any) => rel.product_id === product.id
    // );

    // Extract category IDs from relationships (reverse lookup) // TODO: add this back in
    // const categoryIds = productRelationships.map((rel: any) => rel.category_id);

    // Find matching products for this generic product
    const matchingProducts = serverProductMatching
      .filter((match: any) => match.generic_product_id === product.id)
      .map((match: any) => ({
        seller: match.seller,
        id: match.seller_product_id,
      }));

    return {
      id: product.id,
      name: product.name,
      description: product.description || undefined,
      nameEn: product.name_en || undefined,
      descriptionEn: product.description_en || undefined,
      sizeFormat: product.size_format || ESizeFormat.G,
      weightPerUnit: product.weight_per_unit ?? null,
      weightPer100ml: product.weight_per_100ml ?? null,
      image: toStoredImagePath(product.image) || undefined,
      thumbnail: toStoredImagePath(product.thumbnail) || undefined,
      matchingProducts,

      calories: product.calories,
      protein: product.protein,
      fat: product.fat,
      carbohydrates: product.carbohydrates,
      salt: product.salt,
      sugar: product.sugar,
      fiber: product.fiber,
      saturatedFat: product.saturated_fat,
      monounsaturatedFat: product.monounsaturated_fat,
      polyunsaturatedFat: product.polyunsaturated_fat,
      cholesterol: product.cholesterol,
      water: product.water,
      vitamins: asNutrientAmounts(product.vitamins),
      minerals: asNutrientAmounts(product.minerals),
      otherElements: withTotalDissolvedSolids(
        product.otherElements,
        product.total_dissolved_solids,
      ),
      nutriScore: product.nutri_score,
      totalDissolvedSolids: product.total_dissolved_solids,
      allergens: product.allergens,
      storageConditions: asStorageCondition(product.storage_conditions),
      rate: product.rate,
    };
  });
}

export function* sagas(): Generator {
  yield takeEveryDefault(
    EGenericProductsActions.ADD_GENERIC_PRODUCT,
    addGenericProductInSaga,
    addGenericProductSuccessAction
  );
  yield takeEveryDefault(
    EGenericProductsActions.REMOVE_GENERIC_PRODUCT,
    removeGenericProductInSaga,
    removeGenericProductSuccessAction
  );

  yield takeEveryDefault(
    EGenericProductsActions.UPDATE_GENERIC_PRODUCT,
    updateGenericProductInSaga,
    updateGenericProductSuccessAction
  );

  yield takeEveryDefault(
    EGenericProductsActions.ADD_GENERIC_CATEGORY,
    addGenericCategoryInSaga,
    addGenericCategorySuccessAction
  );

  yield takeEveryDefault(
    EGenericProductsActions.UPDATE_GENERIC_CATEGORY,
    updateGenericCategoryInSaga,
    updateGenericCategorySuccessAction
  );

  yield takeEveryDefault(
    EGenericProductsActions.REMOVE_GENERIC_CATEGORY,
    removeGenericCategoryInSaga,
    removeGenericCategorySuccessAction
  );

  yield takeEvery(
    EGenericProductsActions.GET_INITIAL_GENERIC_PRODUCTS,
    getInitialGenericProductsSaga
  );
  yield takeEvery(EGenericProductsActions.SET_GENERIC_PRODUCTS, setGenericProductsSaga);

  yield takeEvery(EGenericProductsActions.RESET_GENERIC_PRODUCTS, resetGenericProductsSaga);
  yield takeEvery(
    EGenericProductsActions.UPLOAD_GENERIC_PRODUCTS,
    uploadGenericProductsToServerSaga
  );
}
