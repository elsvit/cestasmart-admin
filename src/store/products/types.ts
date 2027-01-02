import { ESeller, EProductsTypes, IProductCategory, IProduct } from '~/types/IProduct';
import { Action } from 'redux';

// Actions Enum
export enum EProductsActions {
  GET_INITIAL_PRODUCTS = 'products/GET_INITIAL_PRODUCTS', // New action
  GET_PRODUCTS = 'products/GET_PRODUCTS',
  SET_SELLER_PRODUCTS = 'products/SET_SELLER_PRODUCTS',
  UPDATE_SELLER_PRODUCTS = 'products/UPDATE_SELLER_PRODUCTS',

  ADD_CATEGORY = 'products/ADD_CATEGORY',
  ADD_CATEGORY_SUCCESS = 'products/ADD_CATEGORY_SUCCESS',
  UPDATE_CATEGORY = 'products/UPDATE_CATEGORY',
  UPDATE_CATEGORY_SUCCESS = 'products/UPDATE_CATEGORY_SUCCESS',
  UPDATE_CATEGORY_WITH_PRODUCTS = 'products/UPDATE_CATEGORY_WITH_PRODUCTS',
  SET_CATEGORY_IS_NOT_FOOD = 'products/SET_CATEGORY_IS_NOT_FOOD',
  SET_CATEGORY_IS_NOT_FOOD_SUCCESS = 'products/SET_CATEGORY_IS_NOT_FOOD_SUCCESS',

  ADD_PRODUCT = 'products/ADD_PRODUCT',
  ADD_PRODUCT_SUCCESS = 'products/ADD_PRODUCT_SUCCESS',
  UPDATE_PRODUCT = 'products/UPDATE_PRODUCT',
  UPDATE_PRODUCT_SUCCESS = 'products/UPDATE_PRODUCT_SUCCESS',
  REMOVE_PRODUCT = 'products/REMOVE_PRODUCT',
  REMOVE_PRODUCT_SUCCESS = 'products/REMOVE_PRODUCT_SUCCESS',

  GET_MERCADONA_PRODUCTS = 'products/GET_MERCADONA_PRODUCTS', // from Mercadona
  GET_MERCADONA_CATEGORY = 'products/GET_MERCADONA_CATEGORY', // from Mercadona
  GET_MERCADONA_PRODUCT = 'products/GET_MERCADONA_PRODUCT', // from Mercadona
  GET_CARREFOUR_PRODUCTS_FROM_JSON = 'products/GET_CARREFOUR_PRODUCTS_FROM_JSON', // from JSON in public/resources/carrefour/products.json

  UPLOAD_CARREFOUR_PRODUCTS_TO_SERVER = 'products/UPLOAD_CARREFOUR_PRODUCTS_TO_SERVER',
  UPLOAD_MERCADONA_PRODUCTS_TO_SERVER = 'products/UPLOAD_MERCADONA_PRODUCTS_TO_SERVER',

  UPDATE_CARREFOUR_PRICES = 'products/UPDATE_CARREFOUR_PRICES',
  UPDATE_MERCADONA_PRICES = 'products/UPDATE_MERCADONA_PRICES',

  CONVERT_SIZE_FORMATS = 'products/CONVERT_SIZE_FORMATS',

  RESET = 'products/RESET',
  CLEAR_CATALOG_SYNC_REPORT = 'products/CLEAR_CATALOG_SYNC_REPORT',
}

// Loadable Type
export type ProductsLoadableT =
  | typeof EProductsActions.ADD_CATEGORY
  | typeof EProductsActions.ADD_PRODUCT
  | typeof EProductsActions.CONVERT_SIZE_FORMATS
  | typeof EProductsActions.GET_CARREFOUR_PRODUCTS_FROM_JSON
  | typeof EProductsActions.GET_INITIAL_PRODUCTS
  | typeof EProductsActions.GET_MERCADONA_CATEGORY
  | typeof EProductsActions.GET_MERCADONA_PRODUCT
  | typeof EProductsActions.GET_MERCADONA_PRODUCTS
  | typeof EProductsActions.GET_PRODUCTS
  | typeof EProductsActions.REMOVE_PRODUCT
  | typeof EProductsActions.SET_CATEGORY_IS_NOT_FOOD
  | typeof EProductsActions.SET_SELLER_PRODUCTS
  | typeof EProductsActions.UPDATE_CATEGORY
  | typeof EProductsActions.UPDATE_CATEGORY_WITH_PRODUCTS
  | typeof EProductsActions.UPDATE_PRODUCT
  | typeof EProductsActions.UPDATE_SELLER_PRODUCTS
  | typeof EProductsActions.UPLOAD_CARREFOUR_PRODUCTS_TO_SERVER
  | typeof EProductsActions.UPLOAD_MERCADONA_PRODUCTS_TO_SERVER
  | typeof EProductsActions.UPDATE_CARREFOUR_PRICES
  | typeof EProductsActions.UPDATE_MERCADONA_PRICES
  | typeof EProductsActions.RESET;

// Action Interfaces
export interface IGetProductsAction extends Action {
  // Not for use, use specific seller
  type: typeof EProductsActions.GET_PRODUCTS;
  payload: {
    seller: ESeller;
  };
}

export interface ISetProductsAction extends Action {
  type: typeof EProductsActions.SET_SELLER_PRODUCTS;
  payload: {
    seller: ESeller;
    [EProductsTypes.CATEGORY]: IProductCategory[];
    [EProductsTypes.PRODUCT]: IProduct[];
  };
}

export interface IGetMercadonaProductsAction extends Action {
  type: typeof EProductsActions.GET_MERCADONA_PRODUCTS;
}

export interface IGetMercadonaCategoryAction extends Action {
  type: typeof EProductsActions.GET_MERCADONA_CATEGORY;
  payload: {
    categoryId: number;
  };
}

export interface IGetMercadonaProductAction extends Action {
  type: typeof EProductsActions.GET_MERCADONA_PRODUCT;
  payload: {
    productId: number | string;
  };
}

export interface IAddProductAction extends Action {
  type: typeof EProductsActions.ADD_PRODUCT;
  payload: {
    seller: ESeller;
    product: IProduct;
    categoryId?: string;
  };
}

export interface IAddProductSuccessAction extends Action {
  type: typeof EProductsActions.ADD_PRODUCT_SUCCESS;
  payload: {
    seller: ESeller;
    product: IProduct;
    categoryId?: string;
  };
}

export interface IUpdateProductAction extends Action {
  type: typeof EProductsActions.UPDATE_PRODUCT;
  payload: {
    seller: ESeller;
    product: IProduct;
  };
}

export interface IUpdateProductSuccessAction extends Action {
  type: typeof EProductsActions.UPDATE_PRODUCT_SUCCESS;
  payload: {
    seller: ESeller;
    product: IProduct;
  };
}

export interface IRemoveProductAction extends Action {
  type: typeof EProductsActions.REMOVE_PRODUCT;
  payload: {
    seller: ESeller;
    id: string;
  };
}

export interface IRemoveProductSuccessAction extends Action {
  type: typeof EProductsActions.REMOVE_PRODUCT_SUCCESS;
  payload: {
    seller: ESeller;
    id: string;
  };
}

export interface IResetProductsAction extends Action {
  type: typeof EProductsActions.RESET;
}

export interface IUpdateCategoryWithProductsAction extends Action {
  type: typeof EProductsActions.UPDATE_CATEGORY_WITH_PRODUCTS;
  payload: {
    seller: ESeller;
    category: IProductCategory;
    products: IProduct[];
  };
}

export interface ISetCategoryIsNotFoodAction extends Action {
  type: typeof EProductsActions.SET_CATEGORY_IS_NOT_FOOD;
  payload: {
    seller: ESeller;
    categoryId: string;
    isNotFood: boolean;
  };
  [key: string]: any;
}

export interface ISetCategoryIsNotFoodSuccessAction extends Action {
  type: typeof EProductsActions.SET_CATEGORY_IS_NOT_FOOD_SUCCESS;
  payload: {
    seller: ESeller;
    categoryId: string;
    isNotFood: boolean;
  };
}

export interface ICatalogSyncProduct {
  id: string;
  name: string;
  price?: number | null;
  date?: string | null;
  isDisabled?: boolean | null;
}

export interface ICatalogSyncReport {
  seller: ESeller;
  newProducts: ICatalogSyncProduct[];
  missingProducts: ICatalogSyncProduct[];
  againAppearedProducts: ICatalogSyncProduct[];
}

export interface IUpdateSellerProductsAction extends Action {
  type: typeof EProductsActions.UPDATE_SELLER_PRODUCTS;
  payload: {
    seller: ESeller;
    [EProductsTypes.CATEGORY]: IProductCategory[];
    [EProductsTypes.PRODUCT]: IProduct[];
    syncReport?: ICatalogSyncReport;
  };
}

export interface IClearCatalogSyncReportAction extends Action {
  type: typeof EProductsActions.CLEAR_CATALOG_SYNC_REPORT;
}

export interface IAddCategoryAction extends Action {
  type: typeof EProductsActions.ADD_CATEGORY;
  payload: {
    seller: ESeller;
    parentCategoryId?: string;
    name: string;
    id: string;
  };
}

export interface IAddCategorySuccessAction extends Action {
  type: typeof EProductsActions.ADD_CATEGORY_SUCCESS;
  payload: {
    seller: ESeller;
    parentCategoryId?: string;
    name: string;
    id: string;
  };
}

export interface IUpdateCategoryAction extends Action {
  type: typeof EProductsActions.UPDATE_CATEGORY;
  payload: {
    seller: ESeller;
    categoryId: string;
    updates: Partial<IProductCategory>;
  };
}

export interface IUpdateCategorySuccessAction extends Action {
  type: typeof EProductsActions.UPDATE_CATEGORY_SUCCESS;
  payload: {
    seller: ESeller;
    categoryId: string;
    updates: Partial<IProductCategory>;
  };
}

export interface IConvertSizeFormatsAction extends Action {
  type: typeof EProductsActions.CONVERT_SIZE_FORMATS;
}

export interface IGetCarrefourProductsFromJSONAction extends Action {
  type: typeof EProductsActions.GET_CARREFOUR_PRODUCTS_FROM_JSON;
}

export interface IUploadCarrefourProductsToServerAction extends Action {
  type: typeof EProductsActions.UPLOAD_CARREFOUR_PRODUCTS_TO_SERVER;
}

export interface IUploadMercadonaProductsToServerAction extends Action {
  type: typeof EProductsActions.UPLOAD_MERCADONA_PRODUCTS_TO_SERVER;
}

export interface IGetInitialProductsAction extends Action {
  type: typeof EProductsActions.GET_INITIAL_PRODUCTS;
  payload: void; // Changed from missing to void
}

export interface IUpdateCarrefourPricesAction extends Action {
  type: typeof EProductsActions.UPDATE_CARREFOUR_PRICES;
}

export interface IUpdateMercadonaPricesAction extends Action {
  type: typeof EProductsActions.UPDATE_MERCADONA_PRICES;
}

// Union type for all actions
export type ProductsActionsT =
  | IAddCategoryAction
  | IAddProductAction
  | IConvertSizeFormatsAction
  | IGetCarrefourProductsFromJSONAction
  | IGetInitialProductsAction
  | IGetMercadonaCategoryAction
  | IGetMercadonaProductAction
  | IGetMercadonaProductsAction
  | IGetProductsAction
  | IRemoveProductAction
  | IResetProductsAction
  | ISetCategoryIsNotFoodAction
  | ISetProductsAction
  | IUpdateCategoryAction
  | IUpdateCategoryWithProductsAction
  | IUpdateProductAction
  | IUpdateProductSuccessAction
  | IUpdateSellerProductsAction
  | IClearCatalogSyncReportAction
  | IUploadCarrefourProductsToServerAction
  | IUpdateCarrefourPricesAction
  | IUpdateMercadonaPricesAction
  | IUploadMercadonaProductsToServerAction;

// State Interfaces
export interface IProductsSellerState {
  [EProductsTypes.CATEGORY]: IProductCategory[];
  [EProductsTypes.PRODUCT]: IProduct[];
}

export interface IProductsState {
  [ESeller.MERCADONA]: IProductsSellerState;
  [ESeller.CARREFOUR]: IProductsSellerState;
  [ESeller.ANOTHER_SELLER]: IProductsSellerState;
  lastCatalogSyncReport?: ICatalogSyncReport | null;
}

export type ProductsStateT = Readonly<IProductsState>;

// Default State Constants
export const DEFAULT_PRODUCTS_SELLER: IProductsSellerState = {
  [EProductsTypes.CATEGORY]: [],
  [EProductsTypes.PRODUCT]: [],
};

export const DEFAULT_PRODUCTS: IProductsState = {
  [ESeller.MERCADONA]: DEFAULT_PRODUCTS_SELLER,
  [ESeller.CARREFOUR]: DEFAULT_PRODUCTS_SELLER,
  [ESeller.ANOTHER_SELLER]: DEFAULT_PRODUCTS_SELLER,
  lastCatalogSyncReport: null,
};
