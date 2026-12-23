import {
  IGenericProductCategory,
  IGenericProduct,
  EGenericProductsTypes,
} from '~/types/IGenericProduct';
import { Action } from 'redux';

// Actions Enum
export enum EGenericProductsActions {
  UPLOAD_GENERIC_PRODUCTS = 'genericProducts/UPLOAD_GENERIC_PRODUCTS', // TODO
  GET_GENERIC_PRODUCTS = 'genericProducts/GET_GENERIC_PRODUCTS',
  GET_INITIAL_GENERIC_PRODUCTS = 'genericProducts/GET_INITIAL_GENERIC_PRODUCTS', // New action
  SET_GENERIC_PRODUCTS = 'genericProducts/SET_GENERIC_PRODUCTS',
  ADD_GENERIC_CATEGORY = 'genericProducts/ADD_GENERIC_CATEGORY',
  ADD_GENERIC_CATEGORY_SUCCESS = 'genericProducts/ADD_GENERIC_CATEGORY_SUCCESS',
  UPDATE_GENERIC_CATEGORY = 'genericProducts/UPDATE_GENERIC_CATEGORY',
  UPDATE_GENERIC_CATEGORY_SUCCESS = 'genericProducts/UPDATE_GENERIC_CATEGORY_SUCCESS',
  REMOVE_GENERIC_CATEGORY = 'genericProducts/REMOVE_GENERIC_CATEGORY',
  REMOVE_GENERIC_CATEGORY_SUCCESS = 'genericProducts/REMOVE_GENERIC_CATEGORY_SUCCESS',
  ADD_GENERIC_PRODUCT = 'genericProducts/ADD_GENERIC_PRODUCT',
  ADD_GENERIC_PRODUCT_SUCCESS = 'genericProducts/ADD_GENERIC_PRODUCT_SUCCESS',
  UPDATE_GENERIC_PRODUCT = 'genericProducts/UPDATE_GENERIC_PRODUCT',
  UPDATE_GENERIC_PRODUCT_SUCCESS = 'genericProducts/UPDATE_GENERIC_PRODUCT_SUCCESS',
  REMOVE_GENERIC_PRODUCT = 'genericProducts/REMOVE_GENERIC_PRODUCT',
  REMOVE_GENERIC_PRODUCT_SUCCESS = 'genericProducts/REMOVE_GENERIC_PRODUCT_SUCCESS',
  RESET_GENERIC_PRODUCTS = 'genericProducts/RESET_GENERIC_PRODUCTS',
}

// Loadable Type
export type GenericProductsLoadableT =
  | typeof EGenericProductsActions.UPLOAD_GENERIC_PRODUCTS // upload to server
  | typeof EGenericProductsActions.GET_GENERIC_PRODUCTS
  | typeof EGenericProductsActions.GET_INITIAL_GENERIC_PRODUCTS // Add to loadable types
  | typeof EGenericProductsActions.SET_GENERIC_PRODUCTS // to IndexDB
  | typeof EGenericProductsActions.ADD_GENERIC_CATEGORY
  | typeof EGenericProductsActions.UPDATE_GENERIC_CATEGORY
  | typeof EGenericProductsActions.REMOVE_GENERIC_CATEGORY
  | typeof EGenericProductsActions.ADD_GENERIC_PRODUCT
  | typeof EGenericProductsActions.UPDATE_GENERIC_PRODUCT
  | typeof EGenericProductsActions.REMOVE_GENERIC_PRODUCT
  | typeof EGenericProductsActions.RESET_GENERIC_PRODUCTS;

// General Product Actions
export interface IResetGenericProductsAction extends Action {
  type: typeof EGenericProductsActions.RESET_GENERIC_PRODUCTS;
  [key: string]: any;
}

export interface ISetGenericProductsAction extends Action {
  type: typeof EGenericProductsActions.SET_GENERIC_PRODUCTS;
  payload: {
    categories: IGenericProductCategory[];
    products: IGenericProduct[];
  };
  [key: string]: any;
}

export interface IAddGenericCategoryAction extends Action {
  type: typeof EGenericProductsActions.ADD_GENERIC_CATEGORY;
  payload: {
    name: string;
    nameEn?: string;
    id: string;
  };
  [key: string]: any;
}

export interface IAddGenericCategorySuccessAction extends Action {
  type: typeof EGenericProductsActions.ADD_GENERIC_CATEGORY_SUCCESS;
  payload: {
    name: string;
    nameEn?: string;
    id: string;
  };
  [key: string]: any;
}

export interface IUpdateGenericCategoryAction extends Action {
  type: typeof EGenericProductsActions.UPDATE_GENERIC_CATEGORY;
  payload: {
    categoryId: string;
    updates: Partial<IGenericProductCategory>;
  };
  [key: string]: any;
}

export interface IUpdateGenericCategorySuccessAction extends Action {
  type: typeof EGenericProductsActions.UPDATE_GENERIC_CATEGORY_SUCCESS;
  payload: {
    categoryId: string;
    updates: Partial<IGenericProductCategory>;
  };
  [key: string]: any;
}

export interface IRemoveGenericCategoryAction extends Action {
  type: typeof EGenericProductsActions.REMOVE_GENERIC_CATEGORY;
  payload: {
    categoryId: string;
  };
  [key: string]: any;
}

export interface IRemoveGenericCategorySuccessAction extends Action {
  type: typeof EGenericProductsActions.REMOVE_GENERIC_CATEGORY_SUCCESS;
  payload: {
    categoryId: string;
  };
  [key: string]: any;
}

export interface IAddGenericProductAction extends Action {
  type: typeof EGenericProductsActions.ADD_GENERIC_PRODUCT;
  payload: {
    categoryId: string;
    product: IGenericProduct;
  };
  [key: string]: any;
}
export interface IAddGenericProductSuccessAction extends Action {
  type: typeof EGenericProductsActions.ADD_GENERIC_PRODUCT_SUCCESS;
  payload: {
    product: IGenericProduct;
  };
  [key: string]: any;
}

export interface IUpdateGenericProductAction extends Action {
  type: typeof EGenericProductsActions.UPDATE_GENERIC_PRODUCT;
  payload: {
    // categoryId: string;
    productId: string;
    updates: Partial<IGenericProduct>;
  };
  [key: string]: any;
}

export interface IUpdateGenericProductSuccessAction extends Action {
  type: typeof EGenericProductsActions.UPDATE_GENERIC_PRODUCT_SUCCESS;
  payload: {
    product: IGenericProduct;
  };
  [key: string]: any;
}

export interface IRemoveGenericProductAction extends Action {
  type: typeof EGenericProductsActions.REMOVE_GENERIC_PRODUCT;
  payload: {
    categoryId: string;
    productId: string;
  };
  [key: string]: any;
}

export interface IRemoveGenericProductSuccessAction extends Action {
  type: typeof EGenericProductsActions.REMOVE_GENERIC_PRODUCT_SUCCESS;
  payload: {
    productId: string;
  };
  [key: string]: any;
}

export interface IUploadGenericProductsToServerAction extends Action {
  type: typeof EGenericProductsActions.UPLOAD_GENERIC_PRODUCTS;
  [key: string]: any;
}

export interface IGetInitialGenericProductsAction extends Action {
  type: typeof EGenericProductsActions.GET_INITIAL_GENERIC_PRODUCTS;
  payload: void; // Changed from missing to void
}

// Union type for all actions
export type GenericProductsActionsT =
  | IAddGenericCategoryAction
  | IUpdateGenericCategoryAction
  | IRemoveGenericCategoryAction
  | ISetGenericProductsAction
  | IAddGenericProductAction
  | IUpdateGenericProductAction
  | IRemoveGenericProductAction
  | IResetGenericProductsAction
  | IUploadGenericProductsToServerAction
  | IGetInitialGenericProductsAction;

// State Interfaces
export interface IGenericProductsState {
  [EGenericProductsTypes.CATEGORY]: IGenericProductCategory[];
  [EGenericProductsTypes.PRODUCT]: IGenericProduct[];
}

export type GenericProductsStateT = Readonly<IGenericProductsState>;

// Default State Constants
export const DEFAULT_GENERIC_PRODUCTS: IGenericProductsState = {
  [EGenericProductsTypes.CATEGORY]: [],
  [EGenericProductsTypes.PRODUCT]: [],
};
