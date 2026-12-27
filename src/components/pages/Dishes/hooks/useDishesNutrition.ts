import { IProduct, EProductsTypes, ESeller } from '~/types/IProduct';
import { IGenericProduct, EGenericSeller, EGenericProductsTypes } from '~/types/IGenericProduct';
import { IDish } from '~/types/IDish';
import { ESizeFormat } from '~/types/ISizes';
import { getStandardizedProductData } from '~/utils/transform';
import { getStandardSizeFormatName } from '~/utils/unitConversion';
import {
  getCheapestMatchingProductPricePerUnit,
  getGenericProductDataPerUnit,
  getProductDataPerUnit,
  getSelectedProductWeightGrams,
} from '~/utils/calculation';

export const useDishesNutrition = (productsState: any, genericProducts: any) => {
  // Helper function to get products by seller
  const getProductsBySeller = (seller: ESeller): IProduct[] => {
    switch (seller) {
      case ESeller.MERCADONA:
        return productsState?.mercadona?.[EProductsTypes.PRODUCT] || [];
      case ESeller.CARREFOUR:
        return productsState?.carrefour?.[EProductsTypes.PRODUCT] || [];
      default:
        return [];
    }
  };

  // Helper function to get generic products by seller
  const getGenericProductsBySeller = (seller: EGenericSeller): IGenericProduct[] => {
    return genericProducts?.[EGenericProductsTypes.PRODUCT] || [];
  };

  // Helper function to get product by seller and ID (same as DishFormModal)
  const getProductBySellerAndId = (productId: string, seller: ESeller): IProduct | null => {
    const sellerKey = String(seller).toLowerCase() as ESeller;
    return (
      productsState[sellerKey]?.[EProductsTypes.PRODUCT]?.find(
        (product: IProduct) => String(product.id) === String(productId)
      ) || null
    );
  };

  const getGenericMatchingSellerProducts = (genericProduct: IGenericProduct): IProduct[] => {
    return (genericProduct.matchingProducts || [])
      .map(matchingProduct =>
        matchingProduct.id && matchingProduct.seller
          ? getProductBySellerAndId(matchingProduct.id, matchingProduct.seller as ESeller)
          : null
      )
      .filter((product): product is IProduct => product != null);
  };

  // Helper function to get product data per unit (same method as DishFormModal)
  const getProductDataPerUnitForDish = (
    product: IProduct | IGenericProduct | undefined,
    genericProduct?: IGenericProduct
  ): {
    unitSize: number;
    pricePerUnit?: number;
    caloriesPerUnit?: number;
    proteinPerUnit?: number;
    fatPerUnit?: number;
    carbohydratesPerUnit?: number;
  } => {
    // For regular products, use the existing getProductDataPerUnit function
    if (product && 'price' in product && 'size' in product) {
      return getProductDataPerUnit(product as IProduct);
    }

    // Generic products use their own nutrition and the cheapest matching seller price
    if (genericProduct) {
      return {
        ...getGenericProductDataPerUnit(genericProduct),
        pricePerUnit: getCheapestMatchingProductPricePerUnit(
          genericProduct,
          getGenericMatchingSellerProducts(genericProduct)
        ),
      };
    }

    // Default fallback
    return {
      unitSize: 100,
      pricePerUnit: undefined,
      caloriesPerUnit: undefined,
      proteinPerUnit: undefined,
      fatPerUnit: undefined,
      carbohydratesPerUnit: undefined,
    };
  };

  // Helper function to calculate nutritional values from products (using same method as DishForm)
  const calculateDishNutrition = (dish: IDish) => {
    if (!dish.products || dish.products.length === 0) {
      return { calories: 0, protein: 0, fat: 0, carbohydrates: 0, totalPrice: 0, weight: 0 };
    }

    const totals = dish.products.reduce(
      (totals, dishProduct) => {
        let productId: string;
        let size: number = 0;
        let sizeFormat: string = '';
        let seller: ESeller | undefined;
        let genericSeller: EGenericSeller | undefined;

        if (typeof dishProduct === 'string') {
          productId = dishProduct;
          size = 1;
        } else {
          productId = dishProduct.id;
          size = dishProduct.size;
          sizeFormat = dishProduct.sizeFormat;
          seller = dishProduct.seller;
          genericSeller = dishProduct.genericSeller;
        }

        let product: IProduct | IGenericProduct | undefined;
        let genericProduct: IGenericProduct | undefined;

        if (genericSeller) {
          const genericProducts = getGenericProductsBySeller(genericSeller);
          genericProduct = genericProducts.find((p: IGenericProduct) => p.id === productId);
          // For generic products, we don't need to find the actual product here
          // because getProductDataPerUnitForDish will handle it using the genericProduct
          product = undefined;
        } else if (seller) {
          const sellerProducts = getProductsBySeller(seller);
          product = sellerProducts.find((p: IProduct) => p.id === productId);
        }

        // Get product data per unit using the same method as DishForm
        const productDataPerUnit = getProductDataPerUnitForDish(product, genericProduct);

        // Calculate multiplier using the same formula as DishForm: size / unitSize
        const multiplier = size / productDataPerUnit.unitSize;

        const sellerProduct = product && 'price' in product ? (product as IProduct) : undefined;

        return {
          calories: totals.calories + (productDataPerUnit.caloriesPerUnit || 0) * multiplier,
          protein: totals.protein + (productDataPerUnit.proteinPerUnit || 0) * multiplier,
          fat: totals.fat + (productDataPerUnit.fatPerUnit || 0) * multiplier,
          carbohydrates:
            totals.carbohydrates + (productDataPerUnit.carbohydratesPerUnit || 0) * multiplier,
          totalPrice: totals.totalPrice + (productDataPerUnit.pricePerUnit || 0) * multiplier,
          weight:
            totals.weight +
            getSelectedProductWeightGrams({
              size,
              sizeFormat,
              weightPerUnit: genericProduct
                ? genericProduct.weightPerUnit
                : sellerProduct?.udSizeFormat === 'g' || !sellerProduct?.udSizeFormat
                  ? sellerProduct?.udSize
                  : undefined,
              weightPer100ml: genericProduct?.weightPer100ml,
            }),
        };
      },
      { calories: 0, protein: 0, fat: 0, carbohydrates: 0, totalPrice: 0, weight: 0 }
    );

    return totals;
  };

  return {
    calculateDishNutrition,
  };
};
