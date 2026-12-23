import { IPricesServer } from '~/utils/priceUtils';
import { ESeller } from '~/types/IProduct';
import cestaSmartDB from '../indexDb';

export const getPrices = async (): Promise<IPricesServer[]> => {
  try {
    return await cestaSmartDB.getPrices();
  } catch (error) {
    console.error('Error getting prices:', error);
    return [];
  }
};

export const getPricesBySeller = async (seller: string): Promise<IPricesServer[]> => {
  try {
    return await cestaSmartDB.getPricesBySeller(seller);
  } catch (error) {
    console.error(`Error getting prices for seller ${seller}:`, error);
    return [];
  }
};

export const getPriceByDateAndSeller = async (
  date: string,
  seller: string
): Promise<IPricesServer | null> => {
  try {
    return await cestaSmartDB.getPriceByDateAndSeller(date, seller);
  } catch (error) {
    console.error(`Error getting price for date ${date} and seller ${seller}:`, error);
    return null;
  }
};

export const setPrice = async (priceData: IPricesServer): Promise<void> => {
  try {
    await cestaSmartDB.setPrice(priceData);
  } catch (error) {
    console.error('Error setting price:', error);
    throw error;
  }
};

export const updatePrice = async (
  date: string,
  seller: string,
  priceData: Partial<IPricesServer>
): Promise<void> => {
  try {
    await cestaSmartDB.updatePrice(date, seller, priceData);
  } catch (error) {
    console.error('Error updating price:', error);
    throw error;
  }
};

export const deletePrice = async (date: string, seller: string): Promise<void> => {
  try {
    await cestaSmartDB.deletePrice(date, seller);
  } catch (error) {
    console.error('Error deleting price:', error);
    throw error;
  }
};

export const clearPrices = async (): Promise<void> => {
  try {
    await cestaSmartDB.clearPrices();
  } catch (error) {
    console.error('Error clearing prices:', error);
    throw error;
  }
};

export const pricesStorage = {
  getPrices,
  getPricesBySeller,
  getPriceByDateAndSeller,
  setPrice,
  updatePrice,
  deletePrice,
  clearPrices,
};
