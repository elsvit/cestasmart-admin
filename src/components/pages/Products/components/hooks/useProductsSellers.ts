import { useDispatch } from 'react-redux';
import { AppDispatch } from '~/store/store';
import { ESeller, EProductsTypes, IProductCategory } from '~/types/IProduct';
import { IProduct } from '~/types/IProduct';
import { useTranslation } from 'react-i18next';
import StoreIcon from '@mui/icons-material/Store';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import {
  getMercadonaProductsAction,
  getMercadonaCategoryAction,
  getCarrefourProductsFromJSONAction,
  uploadMercadonaProductsToServerAction,
  uploadCarrefourProductsToServerAction,
  updateMercadonaPricesAction,
  updateCarrefourPricesAction,
} from '~/store/products';
import { IProductsState } from '~/store/products/types';

export const useProductsSellers = (
  productsState: IProductsState,
  mercadonaCategories: IProductCategory[],
  carrefourCategories: IProductCategory[],
  anotherSellerCategories: IProductCategory[],
  selectedSellerFilter: ESeller | 'all'
) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  const mercadonaFilteredCategories = mercadonaCategories;
  const carrefourFilteredCategories = carrefourCategories;
  const anotherSellerFilteredCategories = anotherSellerCategories;

  const sellersConfig = [
    {
      seller: ESeller.MERCADONA,
      Icon: ShoppingCartIcon,
      name: t('Products.Mercadona', 'Mercadona'),
      categories: mercadonaFilteredCategories,
      hasAddProduct: false,
      hasRefresh: true,
      hasCopyProduct: true,
      hasAddCategory: false,
      hasUpdateCategory: false,
      hasExpandedProductEdit: true,
      getProducts: () => dispatch(getMercadonaProductsAction() as any),
      labelGetProducts: 'Get from API',
      uploadToServer: () => dispatch(uploadMercadonaProductsToServerAction() as any),
      labelUploadToServer: 'To Server',
      updatePrices: () => dispatch(updateMercadonaPricesAction() as any),
      labelUpdatePrices: 'Update Prices',
    },
    {
      seller: ESeller.CARREFOUR,
      Icon: ShoppingCartIcon,
      name: t('Products.Carrefour', 'Carrefour'),
      categories: carrefourFilteredCategories,
      hasAddProduct: false,
      hasRefresh: false,
      hasCopyProduct: false,
      hasAddCategory: false,
      hasUpdateCategory: false,
      hasExpandedProductEdit: true,
      getProducts: () => dispatch(getCarrefourProductsFromJSONAction() as any),
      labelGetProducts: 'Get from JSON',
      uploadToServer: () => dispatch(uploadCarrefourProductsToServerAction() as any),
      labelUploadToServer: 'To Server',
      updatePrices: () => dispatch(updateCarrefourPricesAction() as any),
      labelUpdatePrices: 'Update Prices',
    },
    {
      seller: ESeller.ANOTHER_SELLER,
      Icon: StoreIcon,
      name: 'Another seller',
      categories: anotherSellerFilteredCategories,
      hasAddProduct: true,
      hasRefresh: false,
      hasCopyProduct: true,
      hasAddCategory: true,
      hasUpdateCategory: true,
    },
  ].filter(config => selectedSellerFilter === 'all' || config.seller === selectedSellerFilter);

  return {
    sellersConfig,
  };
};
