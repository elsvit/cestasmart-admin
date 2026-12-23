import { createSelector } from '@reduxjs/toolkit';
import { IReduxStore } from '~/store';

import { IGenericProductsState } from './types';
import { IProduct } from '~/types/IProduct';
import { selectAllProducts } from '../products';
import { EGenericProductsTypes } from '~/types/IGenericProduct';

export const selectGenericCategoriesAndProducts = createSelector(
  [(state: IReduxStore) => state.genericProducts],
  (genericProductsState: IGenericProductsState | undefined) =>
    genericProductsState || {
      [EGenericProductsTypes.CATEGORY]: [],
      [EGenericProductsTypes.PRODUCT]: [],
    }
);

export const selectGenericCategories = createSelector(
  selectGenericCategoriesAndProducts,
  (genericProductsState: IGenericProductsState) =>
    genericProductsState[EGenericProductsTypes.CATEGORY]
);

export const selectGenericProducts = createSelector(
  selectGenericCategoriesAndProducts,
  (genericProductsState: IGenericProductsState) =>
    genericProductsState[EGenericProductsTypes.PRODUCT]
);

export const selectGenericProductsGroupedByCategory = createSelector(
  [selectAllProducts],
  products => {
    return products.reduce(
      (acc, product) => {
        const categoryId = product.id || 'uncategorized';
        if (!acc[categoryId]) {
          acc[categoryId] = [];
        }
        acc[categoryId].push(product);
        return acc;
      },
      {} as Record<string, IProduct[]>
    );
  }
);

export const selectGenericProductById = (productId: string) =>
  createSelector(selectGenericProducts, genericProducts =>
    genericProducts.find(product => product.id === productId)
  );
