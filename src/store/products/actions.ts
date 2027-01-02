import {
  EProductsActions,
  IGetProductsAction,
  IGetInitialProductsAction,
  ISetProductsAction,
  IGetMercadonaCategoryAction,
  IGetMercadonaProductAction,
  IAddProductAction,
  IAddProductSuccessAction,
  IUpdateProductAction,
  IUpdateProductSuccessAction,
  IRemoveProductAction,
  IRemoveProductSuccessAction,
  IResetProductsAction,
  IUpdateCategoryWithProductsAction,
  IUpdateSellerProductsAction,
  IAddCategoryAction,
  IAddCategorySuccessAction,
  IUpdateCategoryAction,
  IUpdateCategorySuccessAction,
  IConvertSizeFormatsAction,
  IGetCarrefourProductsFromJSONAction,
  ISetCategoryIsNotFoodAction,
  ISetCategoryIsNotFoodSuccessAction,
  IUploadCarrefourProductsToServerAction,
  IUploadMercadonaProductsToServerAction,
  IUpdateCarrefourPricesAction,
  IUpdateMercadonaPricesAction,
  IClearCatalogSyncReportAction,
} from './types';

// Action Creators
export const getProductsAction = (payload: IGetProductsAction['payload']): IGetProductsAction => ({
  type: EProductsActions.GET_PRODUCTS,
  payload,
});

export const getMercadonaProductsAction = (currentState?: any) => ({
  type: EProductsActions.GET_MERCADONA_PRODUCTS,
  payload: { currentState },
});

export const getMercadonaCategoryAction = (
  payload: IGetMercadonaCategoryAction['payload']
): IGetMercadonaCategoryAction => ({
  type: EProductsActions.GET_MERCADONA_CATEGORY,
  payload,
});

export const getMercadonaProductAction = (
  payload: IGetMercadonaProductAction['payload']
): IGetMercadonaProductAction => ({
  type: EProductsActions.GET_MERCADONA_PRODUCT,
  payload,
});

export const setProductsAction = (payload: ISetProductsAction['payload']): ISetProductsAction => ({
  type: EProductsActions.SET_SELLER_PRODUCTS,
  payload,
});

export const addProductAction = (payload: IAddProductAction['payload']): IAddProductAction => ({
  type: EProductsActions.ADD_PRODUCT,
  payload,
});

export const addProductSuccessAction = (
  payload: IAddProductSuccessAction['payload']
): IAddProductSuccessAction => ({
  type: EProductsActions.ADD_PRODUCT_SUCCESS,
  payload,
});

export const updateProductAction = (
  payload: IUpdateProductAction['payload']
): IUpdateProductAction => ({
  type: EProductsActions.UPDATE_PRODUCT,
  payload,
});

export const updateProductSuccessAction = (
  payload: IUpdateProductSuccessAction['payload']
): IUpdateProductSuccessAction => ({
  type: EProductsActions.UPDATE_PRODUCT_SUCCESS,
  payload,
});

export const removeProductAction = (
  payload: IRemoveProductAction['payload']
): IRemoveProductAction => ({
  type: EProductsActions.REMOVE_PRODUCT,
  payload,
});

export const removeProductSuccessAction = (
  payload: IRemoveProductSuccessAction['payload']
): IRemoveProductSuccessAction => ({
  type: EProductsActions.REMOVE_PRODUCT_SUCCESS,
  payload,
});

export const updateSellerProductsAction = (
  payload: IUpdateSellerProductsAction['payload']
): IUpdateSellerProductsAction => ({
  type: EProductsActions.UPDATE_SELLER_PRODUCTS,
  payload,
});

export const addCategoryAction = (payload: IAddCategoryAction['payload']): IAddCategoryAction => ({
  type: EProductsActions.ADD_CATEGORY,
  payload,
});

export const addCategorySuccessAction = (
  payload: IAddCategorySuccessAction['payload']
): IAddCategorySuccessAction => ({
  type: EProductsActions.ADD_CATEGORY_SUCCESS,
  payload,
});

export const updateCategoryAction = (
  payload: IUpdateCategoryAction['payload']
): IUpdateCategoryAction => ({
  type: EProductsActions.UPDATE_CATEGORY,
  payload,
});

export const updateCategorySuccessAction = (
  payload: IUpdateCategorySuccessAction['payload']
): IUpdateCategorySuccessAction => ({
  type: EProductsActions.UPDATE_CATEGORY_SUCCESS,
  payload,
});

export const updateMercadonaCategoryWithProductsAction = (
  payload: IUpdateCategoryWithProductsAction['payload']
): IUpdateCategoryWithProductsAction => ({
  type: EProductsActions.UPDATE_CATEGORY_WITH_PRODUCTS,
  payload,
});

export const convertSizeFormatsAction = (): IConvertSizeFormatsAction => ({
  type: EProductsActions.CONVERT_SIZE_FORMATS,
});

export const setCategoryIsNotFoodAction = (
  payload: ISetCategoryIsNotFoodAction['payload']
): ISetCategoryIsNotFoodAction => ({
  type: EProductsActions.SET_CATEGORY_IS_NOT_FOOD,
  payload,
});

export const setCategoryIsNotFoodSuccessAction = (
  payload: ISetCategoryIsNotFoodSuccessAction['payload']
): ISetCategoryIsNotFoodSuccessAction => ({
  type: EProductsActions.SET_CATEGORY_IS_NOT_FOOD_SUCCESS,
  payload,
});

export const resetProductsAction = (): IResetProductsAction => ({
  type: EProductsActions.RESET,
});

export const getCarrefourProductsFromJSONAction = (): IGetCarrefourProductsFromJSONAction => ({
  type: EProductsActions.GET_CARREFOUR_PRODUCTS_FROM_JSON,
});

export const uploadCarrefourProductsToServerAction =
  (): IUploadCarrefourProductsToServerAction => ({
    type: EProductsActions.UPLOAD_CARREFOUR_PRODUCTS_TO_SERVER,
  });

export const uploadMercadonaProductsToServerAction =
  (): IUploadMercadonaProductsToServerAction => ({
    type: EProductsActions.UPLOAD_MERCADONA_PRODUCTS_TO_SERVER,
  });

export const getInitialProductsAction = (): IGetInitialProductsAction => ({
  type: EProductsActions.GET_INITIAL_PRODUCTS,
  payload: undefined, // Add the required payload property
});

export const updateCarrefourPricesAction = (): IUpdateCarrefourPricesAction => ({
  type: EProductsActions.UPDATE_CARREFOUR_PRICES,
});

export const updateMercadonaPricesAction = (): IUpdateMercadonaPricesAction => ({
  type: EProductsActions.UPDATE_MERCADONA_PRICES,
});

export const clearCatalogSyncReportAction = (): IClearCatalogSyncReportAction => ({
  type: EProductsActions.CLEAR_CATALOG_SYNC_REPORT,
});
