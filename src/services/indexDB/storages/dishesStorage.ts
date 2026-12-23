import { IDish, EDishType } from '~/types/IDish';
import { IDishesState } from '~/store/dishes';
import { cestaSmartDB } from '../indexDb';

export const getDishes = async (): Promise<IDishesState | null | undefined> => {
  try {
    const data = await cestaSmartDB.getDishes();

    // Return null if no data, otherwise return the data
    if (data[EDishType.DISH]?.length > 0) {
      return data;
    }
    return null;
  } catch (error) {
    console.error('Error getting dishes:', error);
    return null;
  }
};

export const setDishes = async (dishes: IDishesState) => {
  try {
    await cestaSmartDB.setDishes(dishes);
  } catch (error) {
    console.error('Error setting dishes:', error);
    throw error;
  }
};

export const addDish = async (dish: IDish) => {
  try {
    await cestaSmartDB.addDish(dish);
  } catch (error) {
    console.error('Error adding dish:', error);
    throw error;
  }
};

export const updateDish = async (dish: IDish) => {
  try {
    await cestaSmartDB.updateDish(dish);
  } catch (error) {
    console.error('Error updating dish:', error);
    throw error;
  }
};

export const removeDish = async (id: string) => {
  try {
    await cestaSmartDB.removeDish(id);
  } catch (error) {
    console.error('Error removing dish:', error);
    throw error;
  }
};

export const resetDishes = async () => {
  try {
    // Clear IndexedDB dishes data
    await cestaSmartDB.setDishes({
      [EDishType.DISH]: [],
    });
  } catch (error) {
    console.error('Error resetting dishes:', error);
    throw error;
  }
};

export const dishesStorage = {
  getDishes,
  setDishes,
  addDish,
  updateDish,
  removeDish,
  resetDishes,
};

export default dishesStorage;
