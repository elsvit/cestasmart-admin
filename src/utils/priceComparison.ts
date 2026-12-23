import { IProduct } from '~/types/IProduct';
import { parsePriceToNumber } from './priceUtils';

export interface IPriceComparisonResult {
  updatedProducts: IProduct[];
  updatedCount: number;
  totalProducts: number;
  changes: Array<{
    productId: string;
    productName: string;
    oldPrice: number | null;
    newPrice: number;
  }>;
}

export interface INewPriceData {
  [productId: string]: {
    price: string;
    pricePerUnit: string;
    date: string;
  };
}

/**
 * Compares new prices with existing product prices and returns updated products
 */
export const compareAndUpdateProductPrices = (
  currentProducts: IProduct[],
  newPrices: INewPriceData,
  seller: string
): IPriceComparisonResult => {
  const updatedProducts = [...currentProducts];
  const changes: Array<{
    productId: string;
    productName: string;
    oldPrice: number | null;
    newPrice: number;
  }> = [];
  let updatedCount = 0;

  // Create a map of new prices for faster lookup
  const newPricesMap = new Map<string, number>();
  Object.entries(newPrices).forEach(([productId, priceInfo]) => {
    try {
      const priceNumber = parsePriceToNumber(priceInfo.price);
      newPricesMap.set(productId, priceNumber);
    } catch (error) {
      console.warn(`Failed to parse price for product ${productId}:`, error);
    }
  });

  // Update products with new prices
  updatedProducts.forEach((product, index) => {
    const newPrice = newPricesMap.get(product.id);

    if (newPrice !== undefined) {
      const currentPrice = product.price;

      // Check if price has changed
      const priceChanged =
        currentPrice === null ||
        currentPrice === undefined ||
        Math.abs(currentPrice - newPrice) > 0.01;

      if (priceChanged) {
        console.log(
          `🔄 Updating price for product ${product.name} (${product.id}): ${currentPrice} → ${newPrice}`
        );

        updatedProducts[index] = {
          ...product,
          price: newPrice,
          date: new Date().toISOString().split('T')[0],
        };

        changes.push({
          productId: product.id,
          productName: product.name,
          oldPrice: currentPrice ?? null,
          newPrice: newPrice,
        });

        updatedCount++;
      }
    }
  });

  console.log(
    `📊 Price comparison completed: ${updatedCount} products updated out of ${currentProducts.length} total products`
  );

  return {
    updatedProducts,
    updatedCount,
    totalProducts: currentProducts.length,
    changes,
  };
};

/**
 * Formats price changes for display
 */
export const formatPriceChanges = (changes: IPriceComparisonResult['changes']): string => {
  if (changes.length === 0) {
    return 'No price changes detected.';
  }

  const changesList = changes
    .map(change => {
      const oldPriceStr = change.oldPrice !== null ? `€${change.oldPrice.toFixed(2)}` : 'N/A';
      const newPriceStr = `€${change.newPrice.toFixed(2)}`;
      return `• ${change.productName}: ${oldPriceStr} → ${newPriceStr}`;
    })
    .join('\n');

  return `Price changes detected:\n${changesList}`;
};
