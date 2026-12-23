import { EGenericSeller } from '~/types/IGenericProduct';
import { getLocales } from '~/services/i18n';
import { ELang } from '~/types/ILang';
import { ESeller } from '~/types/IProduct';

const getTranslation = (key: string, fallback: string): string => {
  const translation = getLocales(ELang.en, key);
  return translation === key ? fallback : translation;
};

export const getSellerDisplayName = (seller: ESeller | EGenericSeller): string => {
  switch (seller) {
    case ESeller.MERCADONA:
      return getTranslation('Products.Mercadona', 'Mercadona');
    case ESeller.CARREFOUR:
      return getTranslation('Products.Carrefour', 'Carrefour');
    case ESeller.ANOTHER_SELLER:
      return 'Another Seller';
    case EGenericSeller.GENERIC_PRODUCTS:
      return getTranslation('GenericProducts.GenericProducts', 'Generic Products');
    default:
      return seller;
  }
};
