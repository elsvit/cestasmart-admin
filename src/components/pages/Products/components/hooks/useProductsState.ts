import { useSelector } from 'react-redux';
import { IReduxStore } from '~/store/store';
import { EProductsActions } from '~/store/products';
import { selectGenericCategories, selectGenericProducts } from '~/store/genericProducts/selectors';
import {
  selectAnotherSellerCategories,
  selectMercadonaCategories,
  selectCarrefourCategories,
  selectAnotherSellerProducts,
  selectMercadonaProducts,
  selectCarrefourProducts,
} from '~/store/products';
import { IProductsState } from '~/store/products/types';
import { EGenericProductsActions } from '~/store/genericProducts';
import { ESeller, EProductsTypes } from '~/types/IProduct';

export const useProductsState = () => {
  const isGetMercadonaProductsLoading = useSelector(
    (state: IReduxStore) => state.common.loading[EProductsActions.GET_MERCADONA_PRODUCTS]
  );
  const isGetMercadonaCategoryLoading = useSelector(
    (state: IReduxStore) => state.common.loading[EProductsActions.GET_MERCADONA_CATEGORY]
  );
  const isGetMercadonaProductLoading = useSelector(
    (state: IReduxStore) => state.common.loading[EProductsActions.GET_MERCADONA_PRODUCT]
  );
  const isGetCarrefourProductsFromJSONLoading = useSelector(
    (state: IReduxStore) => state.common.loading[EProductsActions.GET_CARREFOUR_PRODUCTS_FROM_JSON]
  );
  const isUploadCarrefourProductsToServerLoading = useSelector(
    (state: IReduxStore) =>
      state.common.loading[EProductsActions.UPLOAD_CARREFOUR_PRODUCTS_TO_SERVER]
  );
  const isUploadMercadonaProductsToServerLoading = useSelector(
    (state: IReduxStore) =>
      state.common.loading[EProductsActions.UPLOAD_MERCADONA_PRODUCTS_TO_SERVER]
  );
  const isUploadGenericProductsToServerLoading = useSelector(
    (state: IReduxStore) => state.common.loading[EGenericProductsActions.UPLOAD_GENERIC_PRODUCTS]
  );

  const isGetInitialProductsLoading = useSelector(
    (state: IReduxStore) => state.common.loading[EProductsActions.GET_INITIAL_PRODUCTS]
  );

  const isLoading =
    isGetMercadonaProductsLoading ||
    isGetMercadonaCategoryLoading ||
    isGetMercadonaProductLoading ||
    isGetCarrefourProductsFromJSONLoading ||
    isUploadCarrefourProductsToServerLoading ||
    isUploadMercadonaProductsToServerLoading ||
    isUploadGenericProductsToServerLoading ||
    isGetInitialProductsLoading ||
    false;

  const genericCategories = useSelector(selectGenericCategories);
  const genericProductsList = useSelector(selectGenericProducts);

  const productsState: IProductsState = useSelector((state: IReduxStore) => state.products);
  const lastCatalogSyncReport = productsState.lastCatalogSyncReport ?? null;

  // Use the fixed selectors (without function calls)
  const anotherSellerCategories = useSelector(selectAnotherSellerCategories) || [];
  const mercadonaCategories = useSelector(selectMercadonaCategories) || [];
  const carrefourCategories = useSelector(selectCarrefourCategories) || [];
  const anotherSellerProductsList = useSelector(selectAnotherSellerProducts) || [];
  const mercadonaProductsList = useSelector(selectMercadonaProducts) || [];
  const carrefourProductsList = useSelector(selectCarrefourProducts) || [];

  return {
    isLoading,
    genericCategories,
    genericProductsList,
    productsState,
    anotherSellerCategories,
    mercadonaCategories,
    carrefourCategories,
    anotherSellerProductsList,
    mercadonaProductsList,
    carrefourProductsList,
    isUploadGenericProductsToServerLoading,
    isUploadMercadonaProductsToServerLoading,
    isUploadCarrefourProductsToServerLoading,
    lastCatalogSyncReport,
  };
};
