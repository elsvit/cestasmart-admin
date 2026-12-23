import { ESeller, EProductsTypes } from '~/types';
import { EDishType } from '~/types/IDish';
import { productsStorage, dishesStorage } from '~/services/indexDB';
import { EProductsActions } from '~/store/products/types';

/**
 * Migrate data from Redux Persist (localStorage) to IndexedDB
 * This should be called once during the transition
 */
export const migrateFromReduxPersistToIndexedDB = async () => {
  try {
    // Migrate products data
    const persistedProducts = localStorage.getItem('persist:products');
    if (persistedProducts) {
      try {
        const productsData = JSON.parse(persistedProducts);

        for (const seller of Object.values(ESeller)) {
          const sellerData = productsData[seller];
          if (sellerData && typeof sellerData === 'string') {
            const parsed = JSON.parse(sellerData);
            if (
              parsed[EProductsTypes.PRODUCT]?.length > 0 ||
              parsed[EProductsTypes.CATEGORY]?.length > 0
            ) {
              await productsStorage.setSellerProducts({
                type: EProductsActions.SET_SELLER_PRODUCTS, // Use enum instead of string
                payload: {
                  seller,
                  [EProductsTypes.CATEGORY]: parsed[EProductsTypes.CATEGORY] || [],
                  [EProductsTypes.PRODUCT]: parsed[EProductsTypes.PRODUCT] || [],
                },
              });
            }
          }
        }
      } catch (error) {
        console.error('Error migrating products:', error);
      }
    }

    // Migrate dishes data
    const persistedDishes = localStorage.getItem('persist:dishes');
    if (persistedDishes) {
      try {
        const dishesData = JSON.parse(persistedDishes);

        const dishesArray = dishesData[EDishType.DISH];

        if (typeof dishesArray === 'string') {
          const parsedDishes = JSON.parse(dishesArray);

          if (parsedDishes?.length > 0) {
            await dishesStorage.setDishes({
              [EDishType.DISH]: parsedDishes || [],
            });
          }
        }
      } catch (error) {
        console.error('Error migrating dishes:', error);
      }
    }
  } catch (error) {
    console.error('Error during migration:', error);
  }
};

/**
 * Clean up old Redux Persist data after successful migration
 */
export const cleanupOldReduxPersistData = () => {
  try {
    localStorage.removeItem('persist:products');
    localStorage.removeItem('persist:dishes');
  } catch (error) {
    console.error('Error cleaning up old data:', error);
  }
};
