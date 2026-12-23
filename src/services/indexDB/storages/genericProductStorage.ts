import { IGenericProduct, EGenericProductsTypes } from '~/types/IGenericProduct';
import {
  ISetGenericProductsAction,
  IGenericProductsState,
  DEFAULT_GENERIC_PRODUCTS,
} from '~/store/genericProducts/types';

import cestaSmartDB from '../indexDb';

export const getGenericProducts = async (): Promise<Maybe<IGenericProductsState>> => {
  try {
    const data = await cestaSmartDB.getGenericProducts();

    // Return null if no data, otherwise return the data
    if (data.products?.length > 0 || data.categories?.length > 0) {
      return {
        [EGenericProductsTypes.CATEGORY]: data.categories,
        [EGenericProductsTypes.PRODUCT]: data.products,
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting generic products:', error);
    return null;
  }
};

export const setGenericProducts = async (props: ISetGenericProductsAction) => {
  try {
    const { categories, products } = props.payload;

    const data = {
      [EGenericProductsTypes.CATEGORY]: categories || [],
      [EGenericProductsTypes.PRODUCT]: products || [],
    };

    await cestaSmartDB.setGenericProducts(
      data[EGenericProductsTypes.PRODUCT],
      data[EGenericProductsTypes.CATEGORY]
    );
  } catch (error) {
    console.error('Error setting generic products:', error);
    throw error;
  }
};

// Get single generic product by ID
export const getGenericProduct = async (
  productId: string
): Promise<IGenericProduct | undefined> => {
  try {
    return await cestaSmartDB.getGenericProduct(productId);
  } catch (error) {
    console.error(`Error getting generic product ${productId}:`, error);
    return undefined;
  }
};

// Set single generic product
export const setGenericProduct = async (product: IGenericProduct): Promise<void> => {
  try {
    await cestaSmartDB.setGenericProduct(product);
  } catch (error) {
    console.error('Error setting generic product:', error);
    throw error;
  }
};

export const resetGenericProducts = async () => {
  try {
    await cestaSmartDB.setGenericProducts([], []);
  } catch (error) {
    console.error('Error resetting generic products:', error);
    throw error;
  }
};

export default {
  getGenericProducts,
  setGenericProducts,
  getGenericProduct,
  setGenericProduct,
  resetGenericProducts,
};
