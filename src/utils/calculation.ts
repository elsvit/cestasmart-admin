import { IProduct } from '~/types/IProduct';
import { IGenericProduct } from '~/types/IGenericProduct';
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

const scaleNutrient = (value: number | null | undefined, factor: number): number | undefined =>
  value == null ? undefined : value * factor;

const parsePackUnitsFromName = (name?: string | null): number | undefined => {
  if (!name) return undefined;
  const match = name.match(/(\d+)\s*ud/i);
  if (!match) return undefined;
  const units = Number(match[1]);
  return units > 0 ? units : undefined;
};

const getSellerProductBaseAmounts = (
  product: IProduct
): { grams?: number; ml?: number; units?: number } => {
  const format = (product.sizeFormat || '').toLowerCase();
  const size = Number(product.size ?? 0);
  if (!size || size <= 0) {
    return {};
  }

  let grams: number | undefined;
  let ml: number | undefined;
  let units: number | undefined;

  if (format === 'kg') {
    grams = size * 1000;
  } else if (format === 'g' || format === 'gram') {
    grams = size;
  } else if (format === 'l' || format === 'liter') {
    ml = size * 1000;
  } else if (format === 'ml' || format === 'milliliter') {
    ml = size;
  } else if (format === 'ud' || format === 'piece' || format === 'docena') {
    units = format === 'docena' ? size * 12 : size;
    // Some seller packs are stored as 1 ud even when the name says 12 ud / 24 ud.
    if (units === 1) {
      units = parsePackUnitsFromName(product.name) || units;
    }
    if (product.udSize && product.udSize > 0) {
      if (product.udSizeFormat === 'ml') {
        ml = units * product.udSize;
      } else {
        grams = units * product.udSize;
      }
    }
  }

  return { grams, ml, units };
};

export const getSelectedProductWeightGrams = ({
  size,
  sizeFormat,
  weightPerUnit,
  weightPer100ml,
}: {
  size: number;
  sizeFormat?: string;
  weightPerUnit?: number | null;
  weightPer100ml?: number | null;
}): number => {
  const amount = Number(size) || 0;
  if (amount <= 0) {
    return 0;
  }

  const format = (sizeFormat || ESizeFormat.G).toLowerCase();

  if (format === 'ud' || format === 'piece') {
    return weightPerUnit && weightPerUnit > 0 ? amount * weightPerUnit : 0;
  }

  if (format === 'ml' || format === 'milliliter') {
    return weightPer100ml && weightPer100ml > 0 ? (amount * weightPer100ml) / 100 : 0;
  }

  if (format === 'l' || format === 'liter') {
    return weightPer100ml && weightPer100ml > 0 ? (amount * 1000 * weightPer100ml) / 100 : 0;
  }

  if (format === 'kg') {
    return amount * 1000;
  }

  return amount;
};

export const getGenericProductDataPerUnit = (
  genericProduct: IGenericProduct
): {
  unitSize: number;
  caloriesPerUnit?: number;
  proteinPerUnit?: number;
  fatPerUnit?: number;
  carbohydratesPerUnit?: number;
} => {
  const sizeFormat = (genericProduct.sizeFormat || ESizeFormat.G).toLowerCase();

  if (sizeFormat === 'ud') {
    const grams = genericProduct.weightPerUnit;
    const factor = grams && grams > 0 ? grams / 100 : 1;
    return {
      unitSize: 1,
      caloriesPerUnit: scaleNutrient(genericProduct.calories, factor),
      proteinPerUnit: scaleNutrient(genericProduct.protein, factor),
      fatPerUnit: scaleNutrient(genericProduct.fat, factor),
      carbohydratesPerUnit: scaleNutrient(genericProduct.carbohydrates, factor),
    };
  }

  if (sizeFormat === 'ml') {
    const gramsPer100ml = genericProduct.weightPer100ml;
    const factor = gramsPer100ml && gramsPer100ml > 0 ? gramsPer100ml / 100 : 1;
    return {
      unitSize: 100,
      caloriesPerUnit: scaleNutrient(genericProduct.calories, factor),
      proteinPerUnit: scaleNutrient(genericProduct.protein, factor),
      fatPerUnit: scaleNutrient(genericProduct.fat, factor),
      carbohydratesPerUnit: scaleNutrient(genericProduct.carbohydrates, factor),
    };
  }

  return {
    unitSize: 100,
    caloriesPerUnit: genericProduct.calories ?? undefined,
    proteinPerUnit: genericProduct.protein ?? undefined,
    fatPerUnit: genericProduct.fat ?? undefined,
    carbohydratesPerUnit: genericProduct.carbohydrates ?? undefined,
  };
};

export const getSellerProductPricePerGenericUnit = (
  product: IProduct,
  genericProduct: IGenericProduct
): number | undefined => {
  const productPrice = Number(product.price);
  if (!Number.isFinite(productPrice) || productPrice <= 0) {
    return undefined;
  }

  const genericFormat = (genericProduct.sizeFormat || ESizeFormat.G).toLowerCase();
  const { grams, ml, units } = getSellerProductBaseAmounts(product);

  if (genericFormat === 'ud') {
    let unitCount = units;
    if (unitCount == null && grams != null && genericProduct.weightPerUnit) {
      unitCount = grams / genericProduct.weightPerUnit;
    }
    if (
      unitCount == null &&
      ml != null &&
      genericProduct.weightPerUnit &&
      genericProduct.weightPer100ml
    ) {
      unitCount =
        (ml * genericProduct.weightPer100ml) / 100 / genericProduct.weightPerUnit;
    }
    return unitCount && unitCount > 0 ? productPrice / unitCount : undefined;
  }

  if (genericFormat === 'ml') {
    let mlAmount = ml;
    if (mlAmount == null && grams != null && genericProduct.weightPer100ml) {
      mlAmount = (grams / genericProduct.weightPer100ml) * 100;
    }
    if (
      mlAmount == null &&
      units != null &&
      genericProduct.weightPerUnit &&
      genericProduct.weightPer100ml
    ) {
      mlAmount = ((units * genericProduct.weightPerUnit) / genericProduct.weightPer100ml) * 100;
    }
    return mlAmount && mlAmount > 0 ? (productPrice / mlAmount) * 100 : undefined;
  }

  let gramAmount = grams;
  if (gramAmount == null && ml != null && genericProduct.weightPer100ml) {
    gramAmount = (ml * genericProduct.weightPer100ml) / 100;
  }
  if (gramAmount == null && units != null && genericProduct.weightPerUnit) {
    gramAmount = units * genericProduct.weightPerUnit;
  }
  return gramAmount && gramAmount > 0 ? (productPrice / gramAmount) * 100 : undefined;
};

export const getCheapestMatchingProductPricePerUnit = (
  genericProduct: IGenericProduct,
  matchingProducts: IProduct[]
): number | undefined => {
  const prices = matchingProducts
    .map(product => getSellerProductPricePerGenericUnit(product, genericProduct))
    .filter((price): price is number => price != null && Number.isFinite(price) && price > 0);

  if (prices.length === 0) {
    return undefined;
  }

  return Math.min(...prices);
};
