import { IMercadonaPackaging } from '~/types/IMercadona';
import { ESizeFormat } from '~/types/ISizes';
import { EPackaging } from '~/types/IProduct';

export const getStandardizedProductData = ({
  price,
  size,
  sizeFormat,
}: {
  price: number;
  size: number;
  sizeFormat: ESizeFormat;
}): { pricePerStandardSize: number; standardSizeFormat: ESizeFormat; standardSize: number } => {
  if (!price || !size) {
    return { pricePerStandardSize: 0, standardSizeFormat: ESizeFormat.UD, standardSize: 1 };
  }

  switch (sizeFormat) {
    // case ESizeFormat.KG:
    //   // Convert kg to g and calculate price per 100g
    //   const pricePer100g = (price / (size * 1000)) * 100;
    //   return {
    //     pricePerStandardSize: pricePer100g,
    //     standardSizeFormat: ESizeFormat.G,
    //     standardSize: 100,
    //   };

    case ESizeFormat.G:
      // Calculate price per 100g
      const pricePer100gG = (price / size) * 100;
      return {
        pricePerStandardSize: pricePer100gG,
        standardSizeFormat: ESizeFormat.G,
        standardSize: 100,
      };

    // case ESizeFormat.L:
    //   // Convert l to ml and calculate price per 100ml
    //   const pricePer100ml = (price / (size * 1000)) * 100;
    //   return {
    //     pricePerStandardSize: pricePer100ml,
    //     standardSizeFormat: ESizeFormat.ML,
    //     standardSize: 100,
    //   };

    case ESizeFormat.ML:
      // Calculate price per 100ml
      const pricePer100mlML = (price / size) * 100;
      return {
        pricePerStandardSize: pricePer100mlML,
        standardSizeFormat: ESizeFormat.ML,
        standardSize: 100,
      };

    // case ESizeFormat.DOCENA:
    //   // Calculate price per 1 unit in docenas (size * 12 units)
    //   const pricePer12Units = price / (size * 12);
    //   return {
    //     pricePerStandardSize: pricePer12Units,
    //     standardSizeFormat: ESizeFormat.UD,
    //     standardSize: 1,
    //   };

    case ESizeFormat.UD:
    default:
      // Calculate price per 1 unit
      const pricePer1Unit = price / size;
      return {
        pricePerStandardSize: pricePer1Unit,
        standardSizeFormat: ESizeFormat.UD,
        standardSize: 1,
      };
  }
};

export const getPackaging = (packaging: IMercadonaPackaging | string): EPackaging | undefined => {
  switch (packaging) {
    case IMercadonaPackaging.BOTE:
      return EPackaging.BOTELLA;
    case IMercadonaPackaging.GARRAFA:
      return EPackaging.GARRAFA;
    case IMercadonaPackaging.PAQUETE:
      return EPackaging.PAQUETE;
    default:
      return undefined;
  }
};
