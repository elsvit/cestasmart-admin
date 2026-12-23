import {
  IResetGenericProductsAction,
  IGetInitialGenericProductsAction,
  IAddGenericCategoryAction,
  IAddGenericCategorySuccessAction,
  IUpdateGenericCategoryAction,
  IUpdateGenericCategorySuccessAction,
  IRemoveGenericCategoryAction,
  IRemoveGenericCategorySuccessAction,
  ISetGenericProductsAction,
  IAddGenericProductAction,
  IUpdateGenericProductAction,
  IRemoveGenericProductAction,
  EGenericProductsActions,
  IUploadGenericProductsToServerAction,
  IAddGenericProductSuccessAction,
  IUpdateGenericProductSuccessAction,
  IRemoveGenericProductSuccessAction,
} from './types';

// Action Creators
export const setGenericProductsAction = (
  payload: ISetGenericProductsAction['payload']
): ISetGenericProductsAction => ({
  type: EGenericProductsActions.SET_GENERIC_PRODUCTS,
  payload,
});

export const addGenericCategoryAction = (
  payload: IAddGenericCategoryAction['payload']
): IAddGenericCategoryAction => ({
  type: EGenericProductsActions.ADD_GENERIC_CATEGORY,
  payload,
});

export const addGenericCategorySuccessAction = (
  payload: IAddGenericCategorySuccessAction['payload']
): IAddGenericCategorySuccessAction => ({
  type: EGenericProductsActions.ADD_GENERIC_CATEGORY_SUCCESS,
  payload,
});

export const updateGenericCategoryAction = (
  payload: IUpdateGenericCategoryAction['payload']
): IUpdateGenericCategoryAction => ({
  type: EGenericProductsActions.UPDATE_GENERIC_CATEGORY,
  payload,
});

export const updateGenericCategorySuccessAction = (
  payload: IUpdateGenericCategorySuccessAction['payload']
): IUpdateGenericCategorySuccessAction => ({
  type: EGenericProductsActions.UPDATE_GENERIC_CATEGORY_SUCCESS,
  payload,
});

export const removeGenericCategoryAction = (
  payload: IRemoveGenericCategoryAction['payload']
): IRemoveGenericCategoryAction => ({
  type: EGenericProductsActions.REMOVE_GENERIC_CATEGORY,
  payload,
});

export const removeGenericCategorySuccessAction = (
  payload: IRemoveGenericCategorySuccessAction['payload']
): IRemoveGenericCategorySuccessAction => ({
  type: EGenericProductsActions.REMOVE_GENERIC_CATEGORY_SUCCESS,
  payload,
});

export const addGenericProductAction = (
  payload: IAddGenericProductAction['payload']
): IAddGenericProductAction => ({
  type: EGenericProductsActions.ADD_GENERIC_PRODUCT,
  payload,
});

export const addGenericProductSuccessAction = (
  payload: IAddGenericProductSuccessAction['payload']
): IAddGenericProductSuccessAction => ({
  type: EGenericProductsActions.ADD_GENERIC_PRODUCT_SUCCESS,
  payload,
});

export const updateGenericProductAction = (
  payload: IUpdateGenericProductAction['payload']
): IUpdateGenericProductAction => ({
  type: EGenericProductsActions.UPDATE_GENERIC_PRODUCT,
  payload,
});

export const updateGenericProductSuccessAction = (
  payload: IUpdateGenericProductSuccessAction['payload']
): IUpdateGenericProductSuccessAction => ({
  type: EGenericProductsActions.UPDATE_GENERIC_PRODUCT_SUCCESS,
  payload,
});

export const removeGenericProductAction = (
  payload: IRemoveGenericProductAction['payload']
): IRemoveGenericProductAction => ({
  type: EGenericProductsActions.REMOVE_GENERIC_PRODUCT,
  payload,
});

export const removeGenericProductSuccessAction = (
  payload: IRemoveGenericProductSuccessAction['payload']
): IRemoveGenericProductSuccessAction => ({
  type: EGenericProductsActions.REMOVE_GENERIC_PRODUCT_SUCCESS,
  payload,
});

export const uploadGenericProductsToServerAction =
  (): IUploadGenericProductsToServerAction => ({
    type: EGenericProductsActions.UPLOAD_GENERIC_PRODUCTS,
  });

export const resetGenericProductsAction = (): IResetGenericProductsAction => ({
  type: EGenericProductsActions.RESET_GENERIC_PRODUCTS,
});

export const getInitialGenericProductsAction = (): IGetInitialGenericProductsAction => ({
  type: EGenericProductsActions.GET_INITIAL_GENERIC_PRODUCTS,
  payload: undefined, // Add the required payload property
});
