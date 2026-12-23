import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectGenericCategories } from '~/store/genericProducts/selectors';

/**
 * Hook that generates a unique category ID in the format 'c_XXXX'
 * where XXXX is a 4-digit number starting from 0001
 *
 * The hook:
 * 1. Counts existing categories
 * 2. Generates next sequential number (categories.length + 1)
 * 3. Checks if the generated ID already exists
 * 4. If exists, increments until finding a unique ID
 *
 * @returns A string ID in the format "c_XXXX" (e.g., "c_0001", "c_0011")
 */
export const useGenericCategoryId = (): string => {
  const categories = useSelector(selectGenericCategories);

  return useMemo(() => {
    // Ensure categories is an array
    if (!Array.isArray(categories)) {
      return 'c_0001';
    }

    // Get all existing category IDs
    const existingIds = categories.map(category => category.id);

    // Start with the next number after current categories count
    let nextNumber = categories.length + 1;

    // Generate the initial ID
    let generatedId = `c_${nextNumber.toString().padStart(4, '0')}`;

    // Check if this ID already exists, if yes, increment until finding a unique one
    while (existingIds.includes(generatedId)) {
      nextNumber++;
      generatedId = `c_${nextNumber.toString().padStart(4, '0')}`;
    }

    return generatedId;
  }, [categories]);
};
