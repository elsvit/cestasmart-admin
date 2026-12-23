import { useSelector } from 'react-redux';
import { IReduxStore } from '~/store/store';
import { IGenericProduct } from '~/types/IGenericProduct';
import { IProduct, ESeller, EProductsTypes } from '~/types/IProduct';

export const useProducts = (seller: ESeller): IProduct[] => {
  const productsState = useSelector((state: IReduxStore) => state.products);
  return productsState[seller]?.[EProductsTypes.PRODUCT] || [];
};

export const useProduct = (productId: string, seller: ESeller): IProduct | null => {
  const productsState = useSelector((state: IReduxStore) => state.products);
  const products = productsState[seller]?.[EProductsTypes.PRODUCT] || [];

  return products.find(product => String(product.id) === String(productId)) || null;
};

export const useGenericProduct = (productId: string): IGenericProduct | null => {
  const genericProducts = useSelector((state: IReduxStore) => state.genericProducts);
  const products = genericProducts[EProductsTypes.PRODUCT];

  return products.find(product => product.id === productId) || null;
};
