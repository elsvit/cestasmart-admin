import { IProduct, EProductsTypes, ESeller } from '~/types';
import {
  ISetProductsAction,
  IProductsSellerState,
  DEFAULT_PRODUCTS_SELLER,
} from '~/store/products/types';

import cestaSmartDB from '../indexDb';

export const getProducts = async (
  seller: ESeller
): Promise<IProductsSellerState | null | undefined> => {
  try {
    const data = await cestaSmartDB.getProducts(seller);

    // Return null if no data, otherwise return the data
    if (data[EProductsTypes.PRODUCT]?.length > 0 || data[EProductsTypes.CATEGORY]?.length > 0) {
      return data;
    }
    return null;
  } catch (error) {
    console.error(`Error getting products for ${seller}:`, error);
    return null;
  }
};

export const setSellerProducts = async (props: ISetProductsAction) => {
  try {
    const {
      seller,
      [EProductsTypes.CATEGORY]: categories,
      [EProductsTypes.PRODUCT]: products,
    } = props.payload;

    const data = {
      [EProductsTypes.CATEGORY]: categories || [],
      [EProductsTypes.PRODUCT]: products || [],
    };

    await cestaSmartDB.setSellerProducts(seller, data);
  } catch (error) {
    console.error('Error setting products:', error);
    throw error;
  }
};

// Get single product by seller and ID
export const getProduct = async (
  seller: ESeller,
  productId: string
): Promise<IProduct | undefined> => {
  try {
    return await cestaSmartDB.getProduct(seller, productId);
  } catch (error) {
    console.error(`Error getting product ${productId} for ${seller}:`, error);
    return undefined;
  }
};

// Set single product
export const setProduct = async (seller: ESeller, product: IProduct): Promise<void> => {
  try {
    await cestaSmartDB.setProduct(seller, product);
  } catch (error) {
    console.error('Error setting product:', error);
    throw error;
  }
};

export const resetProducts = async () => {
  try {
    // Reset all seller data
    for (const seller of Object.values(ESeller)) {
      await cestaSmartDB.clearSellerData(seller);
    }
  } catch (error) {
    console.error('Error resetting products:', error);
    throw error;
  }
};

// Additional utility functions
export const getStorageStats = async () => {
  try {
    return await cestaSmartDB.getStorageStats();
  } catch (error) {
    console.error('Error getting storage stats:', error);
    return null;
  }
};

export const productsStorage = {
  getProducts,
  setSellerProducts,
  getProduct,
  setProduct,
  resetProducts,
  getStorageStats,
};

export default productsStorage;
