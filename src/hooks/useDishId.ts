import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { IReduxStore } from '~/store/store';
import { EDishType } from '~/types/IDish';

/**
 * Hook that generates a unique dish ID in the format 'd_XXXX'
 * where XXXX is a 4-digit number starting from 0001
 *
 * The hook:
 * 1. Counts existing dishes
 * 2. Generates next sequential number (dishes.length + 1)
 * 3. Checks if the generated ID already exists
 * 4. If exists, increments until finding a unique ID
 *
 * @returns A string ID in the format "d_XXXX" (e.g., "d_0001", "d_0011")
 */
export const useDishId = (): string => {
  const dishes = useSelector((state: IReduxStore) => state.dishes[EDishType.DISH] || []);

  return useMemo(() => {
    // Get all existing dish IDs
    const existingIds = dishes.map(dish => dish.id);

    // Start with the next number after current dishes count
    let nextNumber = dishes.length + 1;

    // Generate the initial ID
    let generatedId = `d_${nextNumber.toString().padStart(4, '0')}`;

    // Check if this ID already exists, if yes, increment until finding a unique one
    while (existingIds.includes(generatedId)) {
      nextNumber++;
      generatedId = `d_${nextNumber.toString().padStart(4, '0')}`;
    }

    return generatedId;
  }, [dishes]);
};
