// Remove the direct store import to avoid circular dependency
// import {store} from '~/store/store';
import { getSettingsAction, getInitialSettingsAction } from '~/store/settings';
import { settingsStorage } from '~/services/localStorage';
import { productsStorage } from '~/services/indexDB/storages/productsStorage';
import { dishesStorage } from '~/services/indexDB/storages/dishesStorage';
import { cestaSmartDB } from '~/services/indexDB/indexDb';
import { ESeller } from '~/types';
import { setProductsAction } from '~/store/products';
import { setDishesAction } from '~/store/dishes';
import { EProductsTypes, EDishType } from '~/types';
import { setGenericProductsAction } from '~/store/genericProducts';
import { IGenericProductCategory } from '~/types/IGenericProduct';
import { getInitialProductsAction } from '~/store/products';
import { getInitialDishesAction } from '~/store/dishes';
import { getInitialGenericProductsAction } from '~/store/genericProducts';
import { databaseInitializer } from '~/services/indexDB/databaseInitializer';

/**
 * Initialize app data from storage on first load
 * This function should be called after the store is configured and persistor is ready
 */
export const initializeAppFromStorage = async (store: any) => {
  try {
    // Use the database initializer interceptor
    // await databaseInitializer.initialize();
    // Get settings from storage
    // const storedSettings = await settingsStorage.getSettings();
    // if (storedSettings) {
    //   store.dispatch(getInitialSettingsAction());
    // }
    // Dispatch actions to load initial data from IndexDB
    // These will trigger the sagas that handle the loading states
    // store.dispatch(getInitialProductsAction());
    // store.dispatch(getInitialGenericProductsAction());
    // store.dispatch(getInitialDishesAction());
  } catch (error) {
    console.error('❌ Error initializing app from storage:', error);
  }
};

/**
 * Check if this is the first time the app is being loaded
 */
export const isFirstTimeLoad = (): boolean => {
  const hasVisited = localStorage.getItem('cestasmart:hasVisited');
  if (!hasVisited) {
    localStorage.setItem('cestasmart:hasVisited', 'true');
    return true;
  }
  return false;
};

const initializationService = {
  initializeAppFromStorage,
  isFirstTimeLoad,
};

export default initializationService;
