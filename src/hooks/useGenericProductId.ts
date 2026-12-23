import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectGenericCategories, selectGenericProducts } from '~/store/genericProducts/selectors';
import { IReduxStore } from '~/store/store';

/**
 * Hook that generates a unique product ID in the format 'p_XXXX'
 * where XXXX is a 4-digit number starting from 0001
 *
 * The hook:
 * 1. Counts existing products across all categories
 * 2. Generates next sequential number (totalProducts.length + 1)
 * 3. Checks if the generated ID already exists
 * 4. If exists, increments until finding a unique ID
 *
 * @returns A string ID in the format "p_XXXX" (e.g., "p_0001", "p_0011")
 */
export const useGenericProductId = (): string => {
  const genericProducts = useSelector(selectGenericProducts);

  return useMemo(() => {
    const existingIds = genericProducts.map(product => product.id);

    // Start with the next number after current products count
    let nextNumber = existingIds.length + 1;

    // Generate the initial ID
    let generatedId = `p_${nextNumber.toString().padStart(4, '0')}`;

    // Check if this ID already exists, if yes, increment until finding a unique one
    while (existingIds.includes(generatedId)) {
      nextNumber++;
      generatedId = `p_${nextNumber.toString().padStart(4, '0')}`;
    }

    return generatedId;
  }, [genericProducts]);
};
