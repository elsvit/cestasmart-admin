import { createSelector } from '@reduxjs/toolkit';
import { ESeller, EProductsTypes, IProduct, IProductCategory } from '~/types/IProduct';
import { IProductsState, IProductsSellerState } from './types';
import { IReduxStore } from '~/store';

export const selectCategoriesAndProductsBySeller = (seller: ESeller) =>
  createSelector(
    [(state: IReduxStore) => state.products],
    (productsState: IProductsState) => productsState[seller]
  );

export const selectProductsCategoriesBySeller = (seller: ESeller) =>
  createSelector(
    [selectCategoriesAndProductsBySeller(seller)],
    (sellerData: IProductsSellerState | undefined) => sellerData?.[EProductsTypes.CATEGORY] || []
  );

export const selectProductsListBySeller = (seller: ESeller) =>
  createSelector(
    [selectCategoriesAndProductsBySeller(seller)],
    (sellerData: IProductsSellerState | undefined) => sellerData?.[EProductsTypes.PRODUCT] || []
  );

export const selectMercadonaCategoriesAndProducts = () =>
  createSelector(
    [selectCategoriesAndProductsBySeller(ESeller.MERCADONA)],
    (sellerData: IProductsSellerState | undefined) => sellerData
  );

export const selectMercadonaCategories = createSelector(
  [selectProductsCategoriesBySeller(ESeller.MERCADONA)],
  (sellerData: IProductCategory[] | undefined) => sellerData
);

export const selectMercadonaProducts = createSelector(
  [selectProductsListBySeller(ESeller.MERCADONA)],
  (sellerData: IProduct[] | undefined) => sellerData
);

export const selectCarrefourCategoriesAndProducts = () =>
  createSelector(
    [selectCategoriesAndProductsBySeller(ESeller.CARREFOUR)],
    (sellerData: IProductsSellerState | undefined) => sellerData
  );

export const selectCarrefourCategories = createSelector(
  [selectProductsCategoriesBySeller(ESeller.CARREFOUR)],
  (sellerData: IProductCategory[] | undefined) => sellerData
);

export const selectCarrefourProducts = createSelector(
  [selectProductsListBySeller(ESeller.CARREFOUR)],
  (sellerData: IProduct[] | undefined) => sellerData
);

export const selectAnotherSellerCategoriesAndProducts = () =>
  createSelector(
    [selectCategoriesAndProductsBySeller(ESeller.ANOTHER_SELLER)],
    (sellerData: IProductsSellerState | undefined) => sellerData
  );

export const selectAnotherSellerCategories = createSelector(
  [selectProductsCategoriesBySeller(ESeller.ANOTHER_SELLER)],
  (sellerData: IProductCategory[] | undefined) => sellerData
);

export const selectAnotherSellerProducts = createSelector(
  [selectProductsListBySeller(ESeller.ANOTHER_SELLER)],
  (sellerData: IProduct[] | undefined) => sellerData
);

// Selector for all products from all sellers
export const selectAllProducts = createSelector(
  [(state: IReduxStore) => state.products],
  (productsState: IProductsState): IProduct[] => {
    const allProducts: IProduct[] = [];

    // Iterate through all sellers and collect their products
    Object.values(ESeller).forEach(seller => {
      const sellerProducts = productsState[seller]?.[EProductsTypes.PRODUCT] || [];
      allProducts.push(...sellerProducts);
    });

    return allProducts;
  }
);

// Selector for a specific product by seller and productId
export const selectProductBySellerAndId = (seller: ESeller, productId: string) =>
  createSelector(
    [selectProductsListBySeller(seller)],
    (products: IProduct[] | undefined): IProduct | undefined => {
      if (!products) return undefined;
      return products.find(product => product.id === productId);
    }
  );
