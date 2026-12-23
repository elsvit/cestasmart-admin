import { ICarrefourProductsJSON, ICarrefourProductsNutritionsJSON } from '~/types/ICarrefour';
import { IProductCategory, IProduct, ESeller, EProductsTypes } from '~/types/IProduct';
import { ESizeFormat, ESellerSizeFormat } from '~/types/ISizes';
import { standardizeSizeUnits } from './unitConversion';
import { IReduxStore } from '~/store';

/**
 * Converts Carrefour JSON data to the required format for the store
 * Removes top categories and summarizes categories
 */
export const parseCarrefourJSONToStoreFormat = ({
  carrefourData,
  nutritions,
  currentCarrefourData,
}: {
  carrefourData: ICarrefourProductsJSON;
  nutritions: ICarrefourProductsNutritionsJSON[];
  currentCarrefourData: IReduxStore['products'][ESeller.CARREFOUR];
}): {
  categories: IProductCategory[];
  products: IProduct[];
} => {
  const categories: IProductCategory[] = [];
  const products: IProduct[] = [];
  const productMap = carrefourData.products;
  const currentCarrefourProducts = currentCarrefourData[EProductsTypes.PRODUCT];
  const currentCarrefourCategories = currentCarrefourData[EProductsTypes.CATEGORY];

  // Process all categories from all main categories and flatten them
  carrefourData.categories.forEach(mainCategory => {
    // Process subcategories within main category
    mainCategory.categories.forEach(category => {
      const categoryId = category.id;

      // Create category (previously was a subcategory of main category)
      const categoryData: IProductCategory = {
        id: categoryId,
        name: category.name,
        categories: [],
        isNotFood: currentCarrefourCategories.find(c => c.id === categoryId)?.isNotFood,
      };

      // Process subcategories
      category.subcategories.forEach(subcategory => {
        const subcategoryId = `${categoryId}_${subcategory.id}`;

        // Create subcategory
        const subcategoryData: IProductCategory = {
          id: subcategoryId,
          name: subcategory.name,
          productIds: [], // Use productIds instead of products
          isNotFood: currentCarrefourCategories.find(c => c.id === subcategoryId)?.isNotFood,
        };

        // Process products in this subcategory
        subcategory.products.forEach(productKey => {
          const productData = productMap[productKey];
          if (productData) {
            // Extract size information from pricePerUnit
            const { size, sizeFormat, pricePerUnit, price } = extractSizeFromPricePerUnit({
              pricePerUnit: productData.pricePerUnit,
              price: productData.price,
              name: productData.name,
            });

            const nutrition = nutritions.find(nutrition => {
              if (!nutrition?.url) return false;
              const nutritionProductId = extractProductIdFromNutritionUrl(nutrition.url);
              return productKey === nutritionProductId;
            });
            const existingProduct = currentCarrefourProducts.find(
              (p: IProduct) => p.id === productKey
            );

            // Convert Carrefour product to IProduct format with correct field mappings
            const convertedProduct: IProduct = {
              seller: ESeller.CARREFOUR,
              id: productKey, // Use product key as ID, not the prop id inside
              name: productData.name || existingProduct?.name || productKey,
              quantity: existingProduct?.quantity || 1,
              packaging: existingProduct?.packaging,
              price: price || existingProduct?.price,
              pricePerUnit: pricePerUnit || existingProduct?.pricePerUnit,
              image: productData.imageUrl || nutrition?.imageUrl || existingProduct?.image, // imageUrl = image
              thumbnail: productData.imageUrl || nutrition?.imageUrl || existingProduct?.thumbnail, // imageUrl = thumbnail
              images: existingProduct?.images,
              productLink: productData.nameLink || nutrition?.url || existingProduct?.productLink, // nameLink = productLink
              size: size || existingProduct?.size || 1,
              sizeFormat: sizeFormat || existingProduct?.sizeFormat || ESizeFormat.UD,
              udSizeFormat: existingProduct?.udSizeFormat,
              udSize: existingProduct?.udSize,
              brand: extractBrandFromName(productData.name) || existingProduct?.brand,
              calories: nutrition?.calories || existingProduct?.calories,
              fat: nutrition?.fat || existingProduct?.fat,
              protein: nutrition?.protein || existingProduct?.protein,
              salt: nutrition?.salt || existingProduct?.salt,
              carbohydrates: nutrition?.carbohydrates || existingProduct?.carbohydrates,
              caloriesPer100g: existingProduct?.caloriesPer100g,
              sugar: existingProduct?.sugar,
              fiber: existingProduct?.fiber,
              saturatedFat: existingProduct?.saturatedFat,
              monounsaturatedFat: existingProduct?.monounsaturatedFat,
              polyunsaturatedFat: existingProduct?.polyunsaturatedFat,
              cholesterol: existingProduct?.cholesterol,
              sodium: existingProduct?.sodium,
              vitamins: existingProduct?.vitamins,
              minerals: existingProduct?.minerals,
              nutriScore: existingProduct?.nutriScore,
              totalDissolvedSolids: existingProduct?.totalDissolvedSolids,
              allergens: existingProduct?.allergens,
              storageConditions: existingProduct?.storageConditions,
              isDisabled: existingProduct?.isDisabled,
              rate: existingProduct?.rate,
              date: productData.date || new Date().toISOString().split('T')[0],
            };

            products.push(convertedProduct);

            // Add product reference to subcategory
            if (subcategoryData.productIds) {
              subcategoryData.productIds.push(convertedProduct.id.toString()); // Store ID, not full object
            }
          }
        });

        // Add subcategory to category
        if (categoryData.categories) {
          categoryData.categories.push(subcategoryData);
        }
      });

      // Add category directly to categories array (no main category wrapper)
      categories.push(categoryData);
    });
  });

  return { categories, products };
};

/**
 * Converts Server products data to the required format for the store
 */
export const parseServerProductsToStoreFormat = (
  serverProducts: any[],
  seller: ESeller
): IProduct[] => {
  return serverProducts.map(prod => ({
    id: prod.id,
    name: prod.name,
    description: prod.description,
    brand: prod.brand,
    quantity: prod.quantity || 1,
    packaging: prod.packaging,
    sizeFormat: prod.size_format,
    size: prod.size,
    udSizeFormat: prod.ud_size_format,
    udSize: prod.ud_size,
    image: prod.image,
    thumbnail: prod.thumbnail,
    images: prod.images,
    productLink: prod.product_link,
    price: prod.price,
    pricePerUnit: prod.price_per_unit,
    seller: seller,
    protein: prod.protein,
    fat: prod.fat,
    carbohydrates: prod.carbohydrates,
    calories: prod.calories,
    caloriesPer100g: prod.calories_per_100g,
    salt: prod.salt,
    sugar: prod.sugar,
    fiber: prod.fiber,
    saturatedFat: prod.saturated_fat,
    monounsaturatedFat: prod.monounsaturated_fat,
    polyunsaturatedFat: prod.polyunsaturated_fat,
    cholesterol: prod.cholesterol,
    sodium: prod.sodium,
    vitamins: prod.vitamins,
    minerals: prod.minerals,
    nutriScore: prod.nutri_score,
    totalDissolvedSolids: prod.total_dissolved_solids,
    allergens: prod.allergens,
    storageConditions: prod.storage_conditions,
    date: prod.date,
  }));
};

/**
 * Helper function to parse price string to number
 */
const parsePrice = (priceString?: string): number => {
  if (!priceString) return 0;

  // Remove currency symbol and spaces, replace comma with dot
  const cleanPrice = priceString.replace(/[€\s]/g, '').replace(',', '.');
  const price = parseFloat(cleanPrice);

  return isNaN(price) ? 0 : price;
};

/**
 * Helper function to format number to 2 decimal places if they exist
 */
// const formatPrice = (price: number): number => {
//   return Math.round(price * 100) / 100;
// };

/**
 * Helper function to extract size and sizeFormat from pricePerUnit
 * Handles variants: €/kg, €/l, €/ud, €/docena
 * Always returns standardized units (g instead of kg, ml instead of l)
 */
const extractSizeFromPricePerUnit = ({
  pricePerUnit,
  price,
  name,
}: {
  pricePerUnit?: string;
  price?: string;
  name: string;
}): {
  size: number;
  sizeFormat: ESizeFormat;
  pricePerUnit: number;
  price: number;
} => {
  const parsedPricePerUnit = pricePerUnit ? parsePrice(pricePerUnit) : 0;
  let parsedPrice = price ? parsePrice(price) : 0;
  let sizeFromName = name && extractSizeFromName(name);
  const sizeFormatFromName = name && extractSizeFormatFromName(name);

  // Standardize size units from name
  if (sizeFromName && sizeFormatFromName) {
    const standardized = standardizeSizeUnits(sizeFromName, sizeFormatFromName);
    sizeFromName = standardized.size;
  }

  if (!pricePerUnit) {
    return { size: 1, sizeFormat: ESizeFormat.UD, pricePerUnit: parsedPrice, price: parsedPrice };
  }

  if (!price) {
    if (
      sizeFromName &&
      (sizeFormatFromName === ESellerSizeFormat.L ||
        sizeFormatFromName === ESellerSizeFormat.KG ||
        sizeFormatFromName === ESellerSizeFormat.G ||
        sizeFormatFromName === ESellerSizeFormat.ML)
    ) {
      parsedPrice = (sizeFromName * parsedPricePerUnit) / 1000;
    } else {
      parsedPrice = parsedPricePerUnit;
    }
  }

  // Extract the unit from pricePerUnit (e.g., "9,73 €/kg" -> "kg")
  // const unitMatch = pricePerUnit.match(/€\/(kg|l|ud|docena)/i);
  const unitMatch = pricePerUnit.match(/€\/(kg|l|ud|docena)/i);

  if (!unitMatch) {
    // Default case if no unit found
    return {
      size: sizeFromName || 1,
      // sizeFormat: sizeFormatFromName || ESizeFormat.UD,
      sizeFormat: ESizeFormat.UD,
      pricePerUnit: parsedPricePerUnit,
      price: parsedPrice,
    };
  }

  const unit = unitMatch[1].toLowerCase();
  const sizeAprox = (1000 * parsedPrice) / parsedPricePerUnit;
  const arrounder = sizeAprox > 1000 ? 100 : 10;

  switch (unit) {
    case 'kg':
      return {
        size: sizeFromName || Math.round(sizeAprox / arrounder) * arrounder,
        sizeFormat: ESizeFormat.G, // Always return G instead of KG
        pricePerUnit: parsedPricePerUnit,
        price: parsedPrice,
      };
    case 'l':
      return {
        size: sizeFromName || Math.round(sizeAprox / arrounder) * arrounder,
        sizeFormat: ESizeFormat.ML, // Always return ML instead of L
        pricePerUnit: parsedPricePerUnit,
        price: parsedPrice,
      };
    // case 'docena':
    //   return {
    //     size: 12,
    //     sizeFormat: ESizeFormat.DOCENA,
    //     pricePerUnit: parsedPricePerUnit,
    //     price: parsedPrice,
    //   };
    case 'ud':
    default:
      return {
        size: 1,
        sizeFormat: ESizeFormat.UD,
        pricePerUnit: parsedPricePerUnit,
        price: parsedPrice,
      };
  }
};

/**
 * Helper function to extract size from product name
 */
const extractSizeFromName = (name: string): number | undefined => {
  if (!name) return undefined;

  // Common size patterns: 1kg, 500g, 1l, 750ml, etc.
  const sizeMatch = name.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|l|ml|cl)/i);
  if (sizeMatch) {
    const value = parseFloat(sizeMatch[1].replace(',', '.'));
    const unit = sizeMatch[2].toLowerCase();

    // Return raw values, let standardizeSizeUnits handle conversion
    switch (unit) {
      case 'kg':
        return value; // Return 1.1, not 1100
      case 'l':
        return value; // Return 1, not 1000
      case 'cl':
        return value; // Return 75, not 750
      case 'g':
      case 'ml':
      default:
        return value;
    }
  }

  return undefined;
};

/**
 * Helper function to extract size format from product name
 */
const extractSizeFormatFromName = (name: string): ESellerSizeFormat | undefined => {
  if (!name) return undefined;

  const sizeMatch = name.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|l|ml|cl|docena|ud)/i);
  if (sizeMatch) {
    const unit = sizeMatch[2].toLowerCase();

    // Map to standard size formats
    switch (unit) {
      case 'kg':
        return ESellerSizeFormat.KG;
      case 'g':
        return ESellerSizeFormat.G;
      case 'l':
        return ESellerSizeFormat.L;
      case 'ml':
      case 'cl':
        return ESellerSizeFormat.ML;
      case 'docena':
        return ESellerSizeFormat.DOCENA;
      case 'ud':
      default:
        return ESellerSizeFormat.UD;
    }
  }

  return ESellerSizeFormat.UD; // Default to unit if no size found
};

/**
 * Helper function to extract brand from product name
 */
const extractBrandFromName = (name: string): string | undefined => {
  if (!name) return undefined;

  // Common brand patterns at the beginning of product names
  const brandPatterns = [
    /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/, // Capitalized words at start
    /^([A-Z]{2,}(?:\s+[A-Z]{2,})*)/, // All caps words at start
  ];

  for (const pattern of brandPatterns) {
    const match = name.match(pattern);
    if (match && match[1]) {
      const potentialBrand = match[1].trim();
      // Filter out common non-brand words
      const nonBrandWords = ['Pack', 'Botella', 'Lata', 'Bote', 'Caja', 'Bolsa'];
      if (!nonBrandWords.some(word => potentialBrand.toLowerCase().includes(word.toLowerCase()))) {
        return potentialBrand;
      }
    }
  }

  return undefined;
};

/**
 * Extracts product identifier from Carrefour nutrition URL
 * @param url - Full nutrition URL (e.g., "https://www.carrefour.es/supermercado/pechuga-de-pollo-entera-carrefour-11-kg-aprox/R-762341814/p")
 * @returns Product identifier (e.g., "pechuga-de-pollo-entera-carrefour-11-kg-aprox")
 */
const extractProductIdFromNutritionUrl = (url: string): string | null => {
  if (!url) return null;

  try {
    const urlObj = new URL(url);
    const pathSegments = urlObj.pathname.split('/').filter(segment => segment);

    // Look for the product identifier segment (usually the second to last segment before the ID)
    // URL pattern: /supermercado/{product-identifier}/R-{id}/p
    if (pathSegments.length >= 3 && pathSegments[0] === 'supermercado') {
      return pathSegments[1];
    }

    return null;
  } catch (error) {
    console.warn('Invalid URL format:', url);
    return null;
  }
};
