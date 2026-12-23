import { ESeller } from '~/types/IProduct';

// Define IPricesServer interface locally to avoid circular dependency issues
export interface IPricesServer {
  date: string;
  seller: ESeller;
  total_products: number;
  prices: {
    [productId: string]: number; // productId: price (just the number)
  };
  created_at?: string;
  updated_at?: string;
}

// Interface for the prices.json structure
export interface ICarrefourPricesJSON {
  date: string;
  totalProducts: number;
  prices: {
    [key: string]: {
      price: string;
      pricePerUnit: string;
      date: string;
    };
  };
}

// Convert ISO date string to YYYY-MM-DD format
export const formatDateToYYYYMMDD = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
};

// Parse price string to number (handle European decimal format)
export const parsePriceToNumber = (priceString: string): number => {
  // Remove currency symbols and spaces
  let cleanPrice = priceString.replace(/[€\s]/g, '');

  // Handle European decimal format (comma as decimal separator)
  // Replace comma with dot for decimal parsing
  cleanPrice = cleanPrice.replace(',', '.');

  const number = parseFloat(cleanPrice);

  if (isNaN(number)) {
    throw new Error(`Invalid price format: ${priceString}`);
  }

  return number;
};

// Convert Carrefour prices JSON to IPricesServer format
export const convertCarrefourPricesToServerFormat = (
  pricesData: ICarrefourPricesJSON,
  seller: ESeller = ESeller.CARREFOUR
): Omit<IPricesServer, 'created_at' | 'updated_at'> => {
  const formattedDate = formatDateToYYYYMMDD(pricesData.date);

  // Convert prices object to the required format: productId -> price (number only)
  const formattedPrices: { [productId: string]: number } = {};

  Object.entries(pricesData.prices).forEach(([productId, priceInfo]) => {
    try {
      // Use the main price, not pricePerUnit
      const priceNumber = parsePriceToNumber(priceInfo.price);
      formattedPrices[productId] = priceNumber;
    } catch (error) {
      console.warn(`Failed to parse price for product ${productId}:`, error);
      // Skip this product if price parsing fails
    }
  });

  return {
    date: formattedDate,
    seller,
    total_products: pricesData.totalProducts,
    prices: formattedPrices,
  };
};

// Fetch prices from JSON file
export const fetchPricesFromJSON = async (): Promise<ICarrefourPricesJSON> => {
  const response = await fetch('/resources/carrefour/prices.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch prices JSON: ${response.status}`);
  }

  return await response.json();
};
