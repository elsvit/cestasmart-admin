import { Reducer, AnyAction } from 'redux';

import { IGenericProductCategory } from '~/types/IGenericProduct';

// Import types from the separated types file
import {
  ISetGenericProductsAction,
  IAddGenericCategoryAction,
  IUpdateGenericCategoryAction,
  IRemoveGenericCategoryAction,
  IAddGenericProductAction,
  IUpdateGenericProductAction,
  IRemoveGenericProductAction,
  DEFAULT_GENERIC_PRODUCTS,
  IGenericProductsState,
  GenericProductsStateT,
  EGenericProductsActions,
} from './types';
import { EGenericProductsTypes } from '~/types/IGenericProduct';

const reducer: Reducer<GenericProductsStateT, AnyAction> = (
  state: GenericProductsStateT = { ...DEFAULT_GENERIC_PRODUCTS },
  action: AnyAction
): IGenericProductsState => {
  switch (action.type) {
    case EGenericProductsActions.RESET_GENERIC_PRODUCTS:
      return { ...DEFAULT_GENERIC_PRODUCTS };

    case EGenericProductsActions.SET_GENERIC_PRODUCTS: {
      const { categories, products } = (action as ISetGenericProductsAction).payload;
      return {
        ...state,
        [EGenericProductsTypes.CATEGORY]: categories,
        [EGenericProductsTypes.PRODUCT]: products,
      };
    }

    case EGenericProductsActions.ADD_GENERIC_CATEGORY_SUCCESS: {
      const { name, nameEn, id } = (action as IAddGenericCategoryAction).payload;
      const newCategory: IGenericProductCategory = {
        id,
        name,
        nameEn,
        genericProductIds: [],
      };
      return {
        ...state,
        [EGenericProductsTypes.CATEGORY]: [...state[EGenericProductsTypes.CATEGORY], newCategory],
      };
    }

    case EGenericProductsActions.UPDATE_GENERIC_CATEGORY_SUCCESS: {
      const { categoryId, updates } = (action as IUpdateGenericCategoryAction).payload;
      const newCategories = state[EGenericProductsTypes.CATEGORY].map(category =>
        category.id === categoryId ? { ...category, ...updates } : category
      );
      return {
        ...state,
        [EGenericProductsTypes.CATEGORY]: newCategories,
      };
    }

    case EGenericProductsActions.REMOVE_GENERIC_CATEGORY_SUCCESS: {
      const { categoryId } = (action as IRemoveGenericCategoryAction).payload;
      return {
        ...state,
        [EGenericProductsTypes.CATEGORY]: state[EGenericProductsTypes.CATEGORY].filter(
          category => category.id !== categoryId
        ),
      };
    }

    case EGenericProductsActions.ADD_GENERIC_PRODUCT_SUCCESS: {
      const { categoryId, product } = (action as IAddGenericProductAction).payload;
      const newCategories = state[EGenericProductsTypes.CATEGORY].map(category =>
        category.id === categoryId && !category.genericProductIds?.some(val => val === product.id)
          ? {
              ...category,
              genericProductIds: [...(category.genericProductIds || []), product.id],
            }
          : category
      );
      const newProducts = [...state[EGenericProductsTypes.PRODUCT], product];

      return {
        ...state,
        [EGenericProductsTypes.CATEGORY]: newCategories,
        [EGenericProductsTypes.PRODUCT]: newProducts,
      };
    }

    case EGenericProductsActions.UPDATE_GENERIC_PRODUCT_SUCCESS: {
      const { productId, updates } = (action as IUpdateGenericProductAction).payload;
      return {
        ...state,
        [EGenericProductsTypes.PRODUCT]: state[EGenericProductsTypes.PRODUCT].map(product =>
          product.id === productId ? { ...product, ...updates } : product
        ),
      };
    }

    case EGenericProductsActions.REMOVE_GENERIC_PRODUCT_SUCCESS: {
      const { categoryId, productId } = (action as IRemoveGenericProductAction).payload;
      const newProducts = state[EGenericProductsTypes.PRODUCT].filter(
        product => product.id !== productId
      );
      const newCategories = state[EGenericProductsTypes.CATEGORY].map(category =>
        category.id === categoryId
          ? {
              ...category,
              genericProductIds: category.genericProductIds?.filter(id => id !== productId),
            }
          : category
      );
      return {
        ...state,
        [EGenericProductsTypes.CATEGORY]: newCategories,
        [EGenericProductsTypes.PRODUCT]: newProducts,
      };
    }

    default:
      return state;
  }
};

export default reducer;
