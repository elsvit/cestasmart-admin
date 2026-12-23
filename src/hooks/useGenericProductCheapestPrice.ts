import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import { selectGenericProducts } from '~/store/genericProducts/selectors';
import { IReduxStore } from '~/store/store';
import { ESeller, EProductsTypes, IProduct } from '~/types/IProduct';
import { getCheapestMatchingProductPricePerUnit } from '~/utils/calculation';

export interface UseGenericProductCheapestPriceParams {
  genericProductId: string;
  sellers?: ESeller[];
}

export const useGenericProductCheapestPrice = ({
  genericProductId,
  sellers,
}: UseGenericProductCheapestPriceParams): number | undefined => {
  const genericProducts = useSelector(selectGenericProducts);
  const productsState = useSelector((state: IReduxStore) => state.products);
  const sellersKey = sellers?.map(seller => String(seller).toLowerCase()).join(',') || '';

  return useMemo(() => {
    if (!genericProductId) {
      return undefined;
    }

    const genericProduct = genericProducts.find(
      product => String(product.id) === String(genericProductId)
    );
    if (!genericProduct) {
      return undefined;
    }

    const sellerFilter = sellersKey ? sellersKey.split(',') : [];
    const matchingProducts = (genericProduct.matchingProducts || [])
      .filter(matchingProduct => {
        if (!matchingProduct.id || !matchingProduct.seller) {
          return false;
        }
        if (sellerFilter.length === 0) {
          return true;
        }
        return sellerFilter.includes(String(matchingProduct.seller).toLowerCase());
      })
      .map(matchingProduct => {
        const sellerKey = String(matchingProduct.seller).toLowerCase() as ESeller;
        return (
          productsState[sellerKey]?.[EProductsTypes.PRODUCT]?.find(
            product => String(product.id) === String(matchingProduct.id)
          ) || null
        );
      })
      .filter((product): product is IProduct => product != null);

    return getCheapestMatchingProductPricePerUnit(genericProduct, matchingProducts);
  }, [genericProductId, genericProducts, productsState, sellersKey]);
};
