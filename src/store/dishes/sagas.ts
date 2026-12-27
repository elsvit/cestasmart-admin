import { call, delay, put, takeEvery, select } from 'redux-saga/effects';
import { setError, setLoaded, setLoading, takeEveryDefault } from '~/store/common/common';
import { EDishType, IDish, IDishProduct } from '~/types/IDish';
import { IDishesState } from '~/store/dishes';
import { dishesStorage } from '~/services/indexDB';
import { waitForSellerCatalogLoad } from '~/store/products/initialLoadGate';
import {
  catalogVersionChanged,
  loadCatalogVersions,
  rememberCatalogVersions,
} from '~/services/server/dataVersions';
import {
  DishesActions,
  ISetDishesAction,
  ICreateDishAction,
  IUpdateDishAction,
  IRemoveDishAction,
  IResetDishesAction,
  IUploadToServerAction,
} from './types';
import {
  setDishesAction,
  addDishSuccessAction,
  updateDishSuccessAction,
  removeDishSuccessAction,
} from './actions';
import { IDishServer } from '~/services/server/dishes/types';
import { ESeller } from '~/types/IProduct';
import { EGenericSeller } from '~/types/IGenericProduct';
import { serverService } from '~/services/server/server-service';
import { IDatabaseDishProductServer } from '~/services/server/dishes/types';
import { toStoredImagePath } from '~/utils/imageUtils';

// Sagas
// TODO: Remove or change this saga
function* getDishesSaga(): Generator<any, void, any> {
  try {
    console.warn('getDishesSaga: NOT IMPLEMENTED');
    // TODO: Implement this
    // Check if categories need to be initialized
    // yield put(initializeCategoriesAction());
  } catch (error) {
    console.error('Error getting dishes:', error);
  }
}

function* getInitialDishesSaga(): Generator<any, void, any> {
  const actionType = DishesActions.GET_INITIAL_DISHES;

  yield put(setLoading({ actionType }));
  try {
    console.log('🔄 Step 1: Loading dishes and categories from IndexedDB...');

    const indexedDBData = yield call(dishesStorage.getDishes);

    if (indexedDBData) {
      if (indexedDBData[EDishType.DISH]?.length > 0) {
        yield put(setDishesAction(indexedDBData));
      }
    }

    // Step 2: Loading dishes and categories from Server and merging...
    console.log('🔄 Step 2: Loading dishes and categories from Server and merging...');

    yield call(waitForSellerCatalogLoad);
    yield call(loadCatalogVersions);

    const dishesService = serverService.dishes;
    const hasLocalDishes = Boolean(indexedDBData?.[EDishType.DISH]?.length);
    const downloadDishes = catalogVersionChanged('dishes.dishes', hasLocalDishes);
    const downloadDishProducts = catalogVersionChanged('dishes.dishProducts', hasLocalDishes);

    if (!downloadDishes && !downloadDishProducts) {
      console.log('✅ Dish catalog version matches local data');
      yield put(setLoaded({ actionType }));
      return;
    }

    try {
      let serverDishes: any[] | null = null;
      let serverDishProducts: any[] | null = null;
      let lastError: unknown;

      for (let attempt = 0; attempt < 4; attempt += 1) {
        try {
          const loaded = yield call(async () => {
            const dishes = await dishesService.getDishes();
            const dishProducts = await dishesService.getDishProducts();
            return [dishes, dishProducts];
          });
          serverDishes = loaded[0];
          serverDishProducts = loaded[1];
          lastError = null;
          break;
        } catch (error) {
          lastError = error;
          console.error(`❌ Dish catalog read failed (${attempt + 1}/4):`, error);
          if (attempt < 3) {
            yield delay(2000 * (attempt + 1));
          }
        }
      }

      if (!serverDishes || !serverDishProducts) {
        throw lastError;
      }
      const convertedDishes = yield call(
        convertServerDishesToStoreFormat,
        serverDishes,
        serverDishProducts
      );
      // Get current state from Redux to merge with
      const currentState: IDishesState = yield select((state: any) => state.dishes);
      const currentDishes = currentState[EDishType.DISH] || [];

      // Merge strategies:

      // Create a map of existing dishes by ID to avoid duplicates
      const existingDishMap = new Map(currentDishes.map(d => [d.id, d]));

      // Update or add Server dishes
      convertedDishes.forEach((serverDish: IDish) => {
        // Always update with Server data to ensure we have the latest information
        existingDishMap.set(serverDish.id, serverDish);
      });

      const mergedDishes = Array.from(existingDishMap.values());
      // Update redux state with MERGED data
      yield put(
        setDishesAction({
          [EDishType.DISH]: mergedDishes,
        })
      );
      yield call(rememberCatalogVersions, ['dishes.dishes', 'dishes.dishProducts']);
    } catch (error) {
      console.error('❌ Error loading data from Server:', error);
      // Continue with IndexedDB data even if Server fails
    }
    console.log('✅ Initial dishes loading completed successfully');
  } catch (error) {
    console.error('❌ Error in getInitialDishesSaga:', error);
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
    yield put(setLoaded({ actionType }));
  }
}

function* setDishesSaga({ payload }: ISetDishesAction): Generator<any, void, any> {
  try {
    // Save to IndexedDB when dishes are set
    yield call(dishesStorage.setDishes, payload);
  } catch (error) {
    console.error('Error setting dishes:', error);
  }
}

// function* addDishSaga({ payload }: ICreateDishAction): Generator<any, void, any> {
//   try {
//     // Save dish to IndexedDB
//     yield call(dishesStorage.addDish, payload);
//   } catch (error) {
//     console.error('Error adding dish:', error);
//   }
// }

export const createDishInSaga = async (payload: IDish) => {
  // Step 1: Create dish in Server
  const dishesService = serverService.dishes;
  // Convert dish to Server format
  const serverDish: IDishServer = {
    id: payload.id,
    name: payload.name,
    description: payload.description || undefined,
    recipe: payload.recipe || undefined,
    name_en: payload.nameEn || undefined,
    description_en: payload.descriptionEn || undefined,
    recipe_en: payload.recipeEn || undefined,
    image: payload.image || undefined,
    thumbnail: payload.thumbnail || undefined,
    difficulty: payload.difficulty || undefined,
    cook_time: payload.cookTime || undefined,
    prep_time: payload.prepTime || undefined,
    min_portions: payload.minPortions || undefined,
    expiration_time: payload.expirationTime || undefined,
    course: payload.course || undefined,
    cuisine: payload.cuisine || undefined,
    preparation_method: payload.preparationMethod || undefined,
    dietary_category: payload.dietaryCategory || undefined,
    meal_time: payload.mealTime || undefined,
    tags: payload.tags || undefined,
    order_index: payload.orderIndex || undefined,
    rating: payload.rating || undefined,
    is_disabled: payload.isDisabled || undefined,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const createdServerDish = await dishesService.createDish(serverDish);

  // Step 2: Create dish products in Server if products exist
  if (payload.products && payload.products.length > 0) {
    const dishProducts = payload.products.map(product => ({
      dish_id: payload.id,
      product_id: product.id,
      seller: (product.seller || product.genericSeller || 'unknown') as ESeller | EGenericSeller,
      size: product.size || 0,
      size_format: product.sizeFormat || 'g',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    const createdDishProducts = await dishesService.bulkUpsertDishProducts(dishProducts);
    console.log('✅ Dish products created in Server:', createdDishProducts.length);
  }

  // Step 3: Create dish in IndexDB
  console.log('💾 Creating dish in IndexDB:', payload.id);
  await dishesStorage.addDish(payload);
  console.log('✅ Dish created in IndexDB:', payload.id);

  console.log('✅ Dish creation completed successfully');

  return payload;
};

// Helper function to convert camelCase to snake_case for Server
const convertCamelToSnakeCase = (obj: any): any => {
  const converted: any = {};

  for (const [key, value] of Object.entries(obj)) {
    let snakeKey = key;

    // Convert specific camelCase fields to snake_case
    switch (key) {
      case 'nameEn':
        snakeKey = 'name_en';
        break;
      case 'descriptionEn':
        snakeKey = 'description_en';
        break;
      case 'recipeEn':
        snakeKey = 'recipe_en';
        break;
      case 'preparationMethod':
        snakeKey = 'preparation_method';
        break;
      case 'dietaryCategory':
        snakeKey = 'dietary_category';
        break;
      case 'mealTime':
        snakeKey = 'meal_time';
        break;
      case 'prepTime':
        snakeKey = 'prep_time';
        break;
      case 'minPortions':
        snakeKey = 'min_portions';
        break;
      case 'expirationTime':
        snakeKey = 'expiration_time';
        break;
      case 'cookTime':
        snakeKey = 'cook_time';
        break;
      case 'orderIndex':
        snakeKey = 'order_index';
        break;
      case 'isDisabled':
        snakeKey = 'is_disabled';
        break;
      case 'createdAt':
        snakeKey = 'created_at';
        break;
      case 'updatedAt':
        snakeKey = 'updated_at';
        break;
      default:
        snakeKey = key; // Keep as is for fields that don't need conversion
    }

    converted[snakeKey] = value;
  }

  return converted;
};

const updateDishInSaga = async (payload: IUpdateDishAction['payload']) => {
  const dishesService = serverService.dishes;

  // Extract products and remove them from the dish data
  const { products, ...dishData } = payload;

  // Convert camelCase fields to snake_case for Server
  const serverDishData = convertCamelToSnakeCase(dishData);

  // Update dish in Server (without products field)
  await dishesService.updateDish(payload.id, serverDishData);

  // Handle dish products separately if they exist
  if (products && products.length > 0) {
    // Delete existing dish products
    await dishesService.deleteAllDishProducts(payload.id);

    // Filter out products without valid seller, then convert to dish_products format
    const validProducts = products.filter(product => product.seller || product.genericSeller);

    if (validProducts.length > 0) {
      const dishProducts = validProducts
        .filter(val => val.seller || val.genericSeller)
        .map(product => ({
          dish_id: payload.id,
          product_id: product.id,
          seller: product.seller || product.genericSeller,
          size: product.size,
          size_format: product.sizeFormat,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })) as IDatabaseDishProductServer[];
      await dishesService.bulkUpsertDishProducts(dishProducts);
    }
  }
  // Then update in IndexedDB
  await dishesStorage.updateDish(payload);

  return payload;
};

const removeDishInSaga = async (id: IRemoveDishAction['payload']) => {
  // Remove dish from Server first
  const dishesService = serverService.dishes;
  await dishesService.deleteDish(id);
  // Then remove from IndexedDB
  await dishesStorage.removeDish(id);
  return id;
};

function* resetDishesSaga(): Generator<any, void, any> {
  try {
    // Reset dishes in IndexedDB
    yield call(dishesStorage.resetDishes);
  } catch (error) {
    console.error('Error resetting dishes:', error);
  }
}

function* cleanupDuplicateDishesSaga(): Generator<any, void, any> {
  try {
    // Get current state to save cleaned up dishes data to IndexedDB
    const currentState: IDishesState = yield select((state: any) => state.dishes);
    yield call(dishesStorage.setDishes, currentState);
  } catch (error) {
    console.error('Error cleaning up duplicate dishes:', error);
  }
}

function* removeEmptyIdDishesSaga(): Generator<any, void, any> {
  try {
    // Get current state to save cleaned dishes data to IndexedDB
    const currentState: IDishesState = yield select((state: any) => state.dishes);
    yield call(dishesStorage.setDishes, currentState);
  } catch (error) {
    console.error('Error removing empty ID dishes:', error);
  }
}

function* uploadToServerSaga(): Generator<any, void, any> {
  try {
    // Get current state
    const currentState: IDishesState = yield select((state: any) => state.dishes);
    const dishes: IDish[] = currentState[EDishType.DISH] || [];

    if (dishes.length === 0) {
      console.warn('No dishes to upload to server');
      return;
    }

    // Create Server client and service
    const dishesService = serverService.dishes;

    // Check if any dishes already exist before uploading
    const dishIds = dishes.map(d => d.id);
    console.log('🔍 Checking if dishes exist in Server:', dishIds);
    const { existing, new: newDishes } = yield call(dishesService.checkDishesExist, dishIds);
    console.log('📊 Existing dishes:', existing.length, 'New dishes:', newDishes.length);

    if (existing.length > 0) {
      console.log('⚠️ Some dishes already exist, showing confirmation dialog...');
      // Show confirmation dialog using simple JavaScript confirm
      const confirmed = yield call(showDishUploadConfirmation, existing.length, newDishes.length);
      console.log('✅ User confirmed:', confirmed);

      if (!confirmed) {
        console.log('❌ Upload cancelled by user');
        return;
      }
    } else {
      console.log('✅ No existing dishes found, proceeding with upload...');
    }

    // Upload dishes (if any)
    if (dishes.length > 0) {
      try {
        console.log(`Uploading ${dishes.length} dishes...`);

        // Convert dishes to Server format and remove duplicates
        const serverDishes = dishes
          .map(
            (dish: IDish): IDishServer => ({
              id: dish.id,
              name: dish.name,
              description: dish.description || undefined,
              recipe: dish.recipe || undefined,
              name_en: dish.nameEn || undefined,
              description_en: dish.descriptionEn || undefined,
              recipe_en: dish.recipeEn || undefined,
              image: dish.image || undefined,
              thumbnail: dish.thumbnail || undefined,
              difficulty: dish.difficulty || undefined,
              cook_time: dish.cookTime || undefined,
              prep_time: dish.prepTime || undefined,
              min_portions: dish.minPortions || undefined,
              expiration_time: dish.expirationTime || undefined,
              course: dish.course || undefined,
              cuisine: dish.cuisine || undefined,
              preparation_method: dish.preparationMethod || undefined,
              dietary_category: dish.dietaryCategory || undefined,
              meal_time: dish.mealTime || undefined,
              tags: dish.tags || undefined,
              order_index: dish.orderIndex || undefined,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })
          )
          .filter((dish, index, self) => index === self.findIndex(d => d.id === dish.id));

        console.log(`After deduplication: ${serverDishes.length} unique dishes`);

        const uploadedDishes = yield call(async () => {
          return await dishesService.bulkUpsertDishes(serverDishes);
        });

        console.log(`Successfully uploaded ${uploadedDishes.length} dishes`);
      } catch (error) {
        console.error('Error uploading dishes to Server:', error);
        return;
      }
    }

    // After uploading dishes, upload dish products
    if (dishes.length > 0) {
      try {
        console.log('Uploading dish products...');

        // Collect all dish products from all dishes
        const allDishProducts: any[] = [];
        dishes.forEach(dish => {
          if (dish.products && dish.products.length > 0) {
            dish.products.forEach(product => {
              // Only include essential fields
              if (dish.id && product.id && (product.seller || product.genericSeller)) {
                allDishProducts.push({
                  dish_id: dish.id,
                  seller: product.seller || product.genericSeller,
                  product_id: product.id,
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                });
              }
            });
          }
        });

        if (allDishProducts.length > 0) {
          console.log(`Uploading ${allDishProducts.length} dish products...`);

          // Use bulk upsert for better performance
          const uploadedDishProducts = yield call(async () => {
            return await dishesService.bulkUpsertDishProducts(allDishProducts);
          });

          console.log(`Successfully uploaded ${uploadedDishProducts.length} dish products`);
        } else {
          console.log('No dish products to upload');
        }
      } catch (error) {
        console.error('Error uploading dish products to Server:', error);
      }
    }
    console.log('Dishes data upload to Server completed');
  } catch (error) {
    console.error('Error in uploadToServerSaga:', error);
  }
}

// Helper function to show confirmation dialog using simple JavaScript confirm
function* showDishUploadConfirmation(
  existingCount: number,
  newCount: number
): Generator<any, boolean, any> {
  const message =
    `${existingCount} dishes already exist in Server and will be updated.\n` +
    `${newCount} new dishes will be added.\n\n` +
    `Do you want to continue with the upload?`;

  console.log('🚨 Showing confirmation dialog with message:', message);

  // Use window.confirm for simple confirmation dialog
  const confirmed = window.confirm(message);

  console.log('🚨 User response:', confirmed);
  return confirmed;
}

// Helper function to convert Server dishes to store format
function convertServerDishesToStoreFormat(
  serverDishes: IDishServer[],
  serverDishProducts: IDatabaseDishProductServer[]
) {
  return serverDishes.map(dish => {
    // Find dish products for this dish
    const dishProductRelations = serverDishProducts.filter(dp => dp.dish_id === dish.id);

    // Convert to store format - you may need to adjust this based on your actual dish structure
    return {
      id: dish.id,
      name: dish.name,
      description: dish.description || '',
      recipe: dish.recipe || '',
      nameEn: dish.name_en || '',
      descriptionEn: dish.description_en || '',
      recipeEn: dish.recipe_en || '',
      image: toStoredImagePath(dish.image) || '',
      thumbnail: toStoredImagePath(dish.thumbnail) || '',
      difficulty: dish.difficulty || '',
      cookTime: dish.cook_time || '',
      prepTime: dish.prep_time || '',
      minPortions: dish.min_portions || '',
      expirationTime: dish.expiration_time || '',
      course: dish.course || '',
      cuisine: dish.cuisine || '',
      preparationMethod: dish.preparation_method || '',
      dietaryCategory: dish.dietary_category || '',
      mealTime: dish.meal_time || '',
      tags: dish.tags || [],
      orderIndex: dish.order_index || 0,
      rating: dish.rating || 0,
      isDisabled: dish.is_disabled || false,
      createdAt: dish.created_at || '',
      updatedAt: dish.updated_at || '',
      products: dishProductRelations.map(dp => ({
        id: dp.product_id,
        seller: Object.values(ESeller).includes(dp.seller as ESeller) ? dp.seller : undefined,
        genericSeller: Object.values(EGenericSeller).includes(dp.seller as EGenericSeller)
          ? dp.seller
          : undefined,
        size: dp.size || 0,
        sizeFormat: dp.size_format || 'g', // Add default sizeFormat as required by interface
      })),
      // Add other fields as needed based on your dish structure
    };
  });
}

export function* sagas(): Generator {
  // yield takeEvery(DishesActions.CREATE_DISH, addDishSaga);
  yield takeEveryDefault(DishesActions.CREATE_DISH, createDishInSaga, addDishSuccessAction);
  yield takeEveryDefault(DishesActions.REMOVE_DISH, removeDishInSaga, removeDishSuccessAction);
  yield takeEveryDefault(DishesActions.UPDATE_DISH, updateDishInSaga, updateDishSuccessAction);

  yield takeEvery(DishesActions.GET_INITIAL_DISHES, getInitialDishesSaga);
  yield takeEvery(DishesActions.GET_DISHES, getDishesSaga);
  yield takeEvery(DishesActions.SET_DISHES, setDishesSaga);
  yield takeEvery(DishesActions.RESET, resetDishesSaga);
  yield takeEvery(DishesActions.UPLOAD_TO_SERVER, uploadToServerSaga);
}
