import { IProduct } from '~/types/IProduct';
import { ESizeFormat } from '~/types/ISizes';

export const calculateCaloriesPerStandardUnit = (
  product: IProduct
): { calories: number; unit: string } => {
  if (!product.calories || !product.size) {
    return { calories: 0, unit: '' };
  }

  const sizeFormat = product.sizeFormat?.toLowerCase() || '';

  // The calories field already contains calories per 100 units or 1ud/piece
  // So we just return it directly with the appropriate unit
  if (sizeFormat === 'g' || sizeFormat === 'gram') {
    return { calories: product.calories, unit: '100g' };
  }

  if (sizeFormat === 'ml' || sizeFormat === 'milliliter') {
    return { calories: product.calories, unit: '100ml' };
  }

  if (sizeFormat === 'ud' || sizeFormat === 'piece') {
    return { calories: product.calories, unit: '1ud' };
  }

  // For other units, return as is
  return { calories: product.calories, unit: `100${sizeFormat}` };
};

// Add function to calculate price per standardized unit
export const calculatePricePerStandardUnit = ({
  productPrice,
  productSize,
  sizeFormat,
  selectedSize,
  caloriesPerUnit,
}: {
  productPrice: number;
  productSize: number;
  sizeFormat: ESizeFormat;
  selectedSize: number;
  caloriesPerUnit?: number;
}):
  | { pricePerUnit?: number; pricePerSelectedSize?: number; caloriesPerSelectedSize?: number }
  | undefined => {
  if (!productPrice || !productSize) {
    return undefined;
  }

  switch (sizeFormat) {
    case ESizeFormat.UD:
      return {
        pricePerUnit: productPrice / productSize,
        pricePerSelectedSize: (productPrice / productSize) * selectedSize,
        caloriesPerSelectedSize: caloriesPerUnit ? caloriesPerUnit * selectedSize : undefined,
      };
    case ESizeFormat.G:
    case ESizeFormat.ML:
    default:
      return {
        pricePerUnit: (productPrice / productSize) * 100,
        pricePerSelectedSize: (productPrice / productSize) * selectedSize,
        caloriesPerSelectedSize: caloriesPerUnit
          ? (caloriesPerUnit / productSize) * selectedSize
          : undefined,
      };
  }
};
// // Replace the existing calculateTotalPriceForAmount function
// export const calculateTotalPriceForAmount = (
//   pricePerUnit: number,
//   sizeFormat: ESizeFormat,
//   selectedAmount: number
// ): number => {
//   if (!product.price || !product.size || !product.sizeFormat) {
//     return 0;
//   }

//   // Use the centralized getStandardizedProductData function
//   const { pricePerStandardSize } = getStandardizedProductData({
//     price: product.price,
//     size: product.size,
//     sizeFormat: product.sizeFormat as ESizeFormat,
//   });

//   // Calculate total price based on the size format
//   switch (product.sizeFormat.toLowerCase()) {
//     case 'kg':
//     case 'g':
//       // For weight-based units, convert to per gram and multiply by selected amount
//       return (pricePerStandardSize / 100) * selectedAmount; // pricePerUnit is per 100g, so divide by 100
//     case 'l':
//     case 'ml':
//       // For volume-based units, convert to per ml and multiply by selected amount
//       return (pricePerStandardSize / 100) * selectedAmount; // pricePerUnit is per 100ml, so divide by 100
//     case 'ud':
//     case 'docena': // TODO check if this is correct
//       // For unit-based items, multiply directly
//       return pricePerStandardSize * selectedAmount;
//     default:
//       // For other units, use the price per unit directly
//       return pricePerStandardSize * selectedAmount;
//   }
// };

// Add function to calculate total calories for selected amount
export const calculateTotalCaloriesForAmount = (
  product: IProduct,
  selectedAmount: number
): number => {
  if (!product.calories || !product.size) {
    return 0;
  }

  const sizeFormat = product.sizeFormat?.toLowerCase() || '';

  // Calculate calories per unit (calories are per 100 units, so divide by 100)
  const caloriesPerUnit = product.calories / 100;

  // Multiply by selected amount
  return caloriesPerUnit * selectedAmount;
};

export const calculateCaloriesForAmount = (
  calories: number,
  amount: number,
  sizeFormat: string | null
): number | undefined => {
  if (!calories || !amount) {
    return;
  }

  switch (sizeFormat ? sizeFormat.toLowerCase() : ESizeFormat.G) {
    case 'ud':
      return calories * amount;
    case 'g':
    case 'ml':
    default:
      return (calories / 100) * amount; // pricePerUnit is per 100g, so divide by 100
  }
};

export const getProductDataPerUnit = (
  product: IProduct
): {
  unitSize: number; // ud = 1, g, ml = 100
  pricePerUnit?: number;
  caloriesPerUnit?: number;
  proteinPerUnit?: number;
  fatPerUnit?: number;
  carbohydratesPerUnit?: number;
} => {
  const sizeFormat = product.sizeFormat?.toLowerCase() || ESizeFormat.G;
  const { size, price, calories, protein, fat, carbohydrates } = product;

  switch (sizeFormat ? sizeFormat.toLowerCase() : ESizeFormat.G) {
    case 'ud':
      return {
        unitSize: 1,
        pricePerUnit: price && size ? price / size : undefined,
        caloriesPerUnit: calories && size ? calories / size : undefined,
        proteinPerUnit: protein && size ? protein / size : undefined,
        fatPerUnit: fat && size ? fat / size : undefined,
        carbohydratesPerUnit: carbohydrates && size ? carbohydrates / size : undefined,
      };
    case 'g':
    case 'ml':
    default:
      return {
        unitSize: 100,
        pricePerUnit: price && size ? (price / size) * 100 : undefined,
        // Nutrition values are already per 100g/ml, so return them as-is (handle null values)
        caloriesPerUnit: calories ?? undefined,
        proteinPerUnit: protein ?? undefined,
        fatPerUnit: fat ?? undefined,
        carbohydratesPerUnit: carbohydrates ?? undefined,
      };
  }
};
