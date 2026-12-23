import { ESeller, EProductsTypes, IProduct, IProductCategory } from '~/types/IProduct';
import { IGenericProduct, IGenericProductCategory } from '~/types/IGenericProduct';
import { IDish, EDishType } from '~/types/IDish';
import { IProductsSellerState, DEFAULT_PRODUCTS_SELLER } from '~/store/products/types';
import { IDishesState } from '~/store/dishes';
import BaseIndexedDB, { DBConfig } from '~/services/indexDB/baseIndexedDB';
import { IPricesServer } from '~/utils/priceUtils';

// Database configuration with separate stores for each seller and data type
const DB_CONFIG: DBConfig = {
  name: 'CestaSmart',
  version: 3, // Increment version to trigger schema update
  stores: [
    // Mercadona Products
    {
      name: 'mercadona_products',
      keyPath: 'id',
      indexes: [
        { name: 'category', keyPath: 'category' },
        { name: 'subCategory', keyPath: 'subCategory' },
        { name: 'name', keyPath: 'name' },
        { name: 'brand', keyPath: 'brand' },
      ],
    },
    // Mercadona Categories
    {
      name: 'mercadona_categories',
      keyPath: 'id',
      indexes: [{ name: 'name', keyPath: 'name' }],
    },

    // Carrefour Products
    {
      name: 'carrefour_products',
      keyPath: 'id',
      indexes: [
        { name: 'category', keyPath: 'category' },
        { name: 'subCategory', keyPath: 'subCategory' },
        { name: 'name', keyPath: 'name' },
        { name: 'brand', keyPath: 'brand' },
      ],
    },
    // Carrefour Categories
    {
      name: 'carrefour_categories',
      keyPath: 'id',
      indexes: [{ name: 'name', keyPath: 'name' }],
    },

    // Another seller Products
    {
      name: 'another_seller_products',
      keyPath: 'id',
      indexes: [
        { name: 'category', keyPath: 'category' },
        { name: 'subCategory', keyPath: 'subCategory' },
        { name: 'name', keyPath: 'name' },
        { name: 'brand', keyPath: 'brand' },
      ],
    },
    // Another seller Categories
    {
      name: 'another_seller_categories',
      keyPath: 'id',
      indexes: [{ name: 'name', keyPath: 'name' }],
    },

    // Generic Products
    {
      name: 'generic_products',
      keyPath: 'id',
      indexes: [
        { name: 'name', keyPath: 'name' },
        { name: 'sizeFormat', keyPath: 'sizeFormat' },
      ],
    },
    // General Product Categories
    {
      name: 'generic_categories',
      keyPath: 'id',
      indexes: [{ name: 'name', keyPath: 'name' }],
    },

    // Dishes
    {
      name: 'dishes',
      keyPath: 'id',
      indexes: [
        { name: 'name', keyPath: 'name' },
        { name: 'category', keyPath: 'category' },
        { name: 'subCategory', keyPath: 'subCategory' },
      ],
    },
    // Dish Categories
    {
      name: 'dish_categories',
      keyPath: 'id',
      indexes: [{ name: 'name', keyPath: 'name' }],
    },

    // Prices
    {
      name: 'prices',
      keyPath: 'id', // Use a single key path, we'll generate composite IDs
      indexes: [
        { name: 'date', keyPath: 'date' },
        { name: 'seller', keyPath: 'seller' },
        { name: 'date_seller', keyPath: ['date', 'seller'] },
      ],
    },

    // Metadata for tracking
    {
      name: 'metadata',
      keyPath: 'key',
    },
  ],
};

interface Metadata {
  key: string;
  lastUpdated: number;
  itemsCount: number;
  dataSize: number;
}

class CestaSmartDB extends BaseIndexedDB {
  constructor() {
    super(DB_CONFIG);
  }

  // Inherits methods from BaseIndexedDB: getAll, get, put, putMany, clear, count, delete

  // Helper to get store names for a seller
  private getSellerStoreNames(seller: ESeller): { products: string; categories: string } {
    const storeMap = {
      [ESeller.MERCADONA]: { products: 'mercadona_products', categories: 'mercadona_categories' },
      [ESeller.CARREFOUR]: { products: 'carrefour_products', categories: 'carrefour_categories' },
      [ESeller.ANOTHER_SELLER]: {
        products: 'another_seller_products',
        categories: 'another_seller_categories',
      },
    };
    return storeMap[seller];
  }

  // Products Methods
  async getProducts(seller: ESeller): Promise<IProductsSellerState> {
    try {
      const stores = this.getSellerStoreNames(seller);
      const [products, categories] = await Promise.all([
        this.getAll<IProduct>(stores.products),
        this.getAll<IProductCategory>(stores.categories),
      ]);

      return {
        [EProductsTypes.PRODUCT]: products,
        [EProductsTypes.CATEGORY]: categories,
      };
    } catch (error) {
      console.error(`Error getting products for ${seller}:`, error);
      return DEFAULT_PRODUCTS_SELLER;
    }
  }

  async setSellerProducts(seller: ESeller, data: IProductsSellerState): Promise<void> {
    try {
      const stores = this.getSellerStoreNames(seller);
      const products = data[EProductsTypes.PRODUCT] || [];
      const categories = data[EProductsTypes.CATEGORY] || [];

      await this.init();
      if (!this.db) {
        throw new Error('Database not initialized');
      }

      // Clear and write in one transaction so a failed save keeps the previous catalog.
      await new Promise<void>((resolve, reject) => {
        const transaction = this.db!.transaction([stores.products, stores.categories], 'readwrite');
        const productStore = transaction.objectStore(stores.products);
        const categoryStore = transaction.objectStore(stores.categories);
        productStore.clear();
        categoryStore.clear();
        products.forEach(product => productStore.put(product));
        categories.forEach(category => categoryStore.put(category));
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () =>
          reject(transaction.error || new Error('IndexedDB transaction aborted'));
      });

      // Update metadata
      await this.updateMetadata(
        `${seller}_products`,
        products.length + categories.length,
        JSON.stringify(data).length
      );
    } catch (error) {
      console.error(`Error setting products for ${seller}:`, error);
      throw error;
    }
  }

  // Get single product by seller and productId
  async getProduct(seller: ESeller, productId: string): Promise<IProduct | undefined> {
    try {
      const stores = this.getSellerStoreNames(seller);
      return await this.get<IProduct>(stores.products, productId);
    } catch (error) {
      console.error(`Error getting product ${productId} for ${seller}:`, error);
      return undefined;
    }
  }

  // Add or update single product
  async setProduct(seller: ESeller, product: IProduct): Promise<void> {
    try {
      const stores = this.getSellerStoreNames(seller);
      await this.put(stores.products, product);
    } catch (error) {
      console.error(`Error setting product for ${seller}:`, error);
      throw error;
    }
  }

  // Clear all data for a seller
  async clearSellerData(seller: ESeller): Promise<void> {
    try {
      const stores = this.getSellerStoreNames(seller);
      await Promise.all([this.clear(stores.products), this.clear(stores.categories)]);
    } catch (error) {
      console.error(`Error clearing data for ${seller}:`, error);
    }
  }

  // Generic Products Methods
  async getGenericProducts(): Promise<{
    products: IGenericProduct[];
    categories: IGenericProductCategory[];
  }> {
    try {
      // Ensure database is initialized before using it
      if (!this.db) {
        await this.init();
      }

      const [products, categories] = await Promise.all([
        this.getAll<IGenericProduct>('generic_products'),
        this.getAll<IGenericProductCategory>('generic_categories'),
      ]);

      return { products, categories };
    } catch (error) {
      console.error('Error getting general products:', error);
      return { products: [], categories: [] };
    }
  }

  // Get single generic product
  async getGenericProduct(productId: string): Promise<IGenericProduct | undefined> {
    try {
      return await this.get<IGenericProduct>('generic_products', productId);
    } catch (error) {
      console.error(`Error getting generic product ${productId}:`, error);
      return undefined;
    }
  }

  // Set single generic product
  async setGenericProduct(product: IGenericProduct): Promise<void> {
    try {
      await this.put('generic_products', product);
    } catch (error) {
      console.error('Error setting generic product:', error);
      throw error;
    }
  }

  async setGenericProducts(
    products: IGenericProduct[],
    categories: IGenericProductCategory[]
  ): Promise<void> {
    try {
      // Ensure database is initialized before using it
      if (!this.db) {
        await this.init();
      }

      // Check if object stores exist before clearing
      const storesExist =
        this.db!.objectStoreNames.contains('generic_products') &&
        this.db!.objectStoreNames.contains('generic_categories');

      if (!storesExist) {
        console.warn('Generic product stores do not exist. Database may need to be recreated.');
        // For now, just log and return - you might want to trigger a database recreation here
        return;
      }

      // Clear existing data
      await Promise.all([this.clear('generic_products'), this.clear('generic_categories')]);

      // Store new data
      if (products.length > 0) {
        await this.putMany('generic_products', products);
      }
      if (categories.length > 0) {
        await this.putMany('generic_categories', categories);
      }

      // Update metadata
      await this.updateMetadata(
        'generic_products',
        products.length + categories.length,
        JSON.stringify({ products, categories }).length
      );
    } catch (error) {
      console.error('Error setting generic products:', error);
      throw error;
    }
  }

  // Dishes Methods
  async getDishes(): Promise<IDishesState> {
    try {
      const [dishes, categories] = await Promise.all([
        this.getAll<IDish>('dishes'),
        this.getAll<any>('dish_categories'), // Using any since we don't have IDishCategory type
      ]);

      return {
        [EDishType.DISH]: dishes,
      };
    } catch (error) {
      console.error('Error getting dishes:', error);
      return {
        [EDishType.DISH]: [],
      };
    }
  }

  async setDishes(data: IDishesState): Promise<void> {
    try {
      const dishes = data[EDishType.DISH] || [];

      // An empty write used to clear the saved dish while a Hetzner retry was still running.
      if (dishes.length === 0) {
        return;
      }

      // Clear existing data
      await Promise.all([this.clear('dishes'), this.clear('dish_categories')]);

      // Store new data
      if (dishes.length > 0) {
        await this.putMany('dishes', dishes);
      }

      // Update metadata
      await this.updateMetadata('dishes', dishes.length, JSON.stringify(data).length);
    } catch (error) {
      console.error('Error setting dishes:', error);
      throw error;
    }
  }

  // Add single dish
  async addDish(dish: IDish): Promise<void> {
    try {
      await this.put('dishes', dish);
    } catch (error) {
      console.error('Error adding dish:', error);
      throw error;
    }
  }

  // Update single dish
  async updateDish(dish: IDish): Promise<void> {
    try {
      await this.put('dishes', dish);
    } catch (error) {
      console.error('Error updating dish:', error);
      throw error;
    }
  }

  // Remove dish
  async removeDish(dishId: string): Promise<void> {
    try {
      await this.delete('dishes', dishId);
    } catch (error) {
      console.error('Error removing dish:', error);
      throw error;
    }
  }

  // Prices Methods
  async getPrices(): Promise<IPricesServer[]> {
    try {
      return await this.getAll<IPricesServer>('prices');
    } catch (error) {
      console.error('Error getting prices:', error);
      return [];
    }
  }

  async getPricesBySeller(seller: string): Promise<IPricesServer[]> {
    try {
      // Since we don't have getAllByIndex, we'll filter after getting all
      const allPrices = await this.getAll<IPricesServer>('prices');
      return allPrices.filter(price => price.seller === seller);
    } catch (error) {
      console.error(`Error getting prices for seller ${seller}:`, error);
      return [];
    }
  }

  async getPriceByDateAndSeller(date: string, seller: string): Promise<IPricesServer | null> {
    try {
      // Generate composite ID
      const compositeId = `${date}_${seller}`;
      const result = await this.get<IPricesServer>('prices', compositeId);
      return result || null;
    } catch (error) {
      console.error(`Error getting price for date ${date} and seller ${seller}:`, error);
      return null;
    }
  }

  async setPrice(priceData: IPricesServer): Promise<void> {
    try {
      // Generate composite ID
      const compositeId = `${priceData.date}_${priceData.seller}`;
      await this.put('prices', { ...priceData, id: compositeId });
    } catch (error) {
      console.error('Error setting price:', error);
      throw error;
    }
  }

  async updatePrice(date: string, seller: string, priceData: Partial<IPricesServer>): Promise<void> {
    try {
      const compositeId = `${date}_${seller}`;
      const existing = await this.get<IPricesServer>('prices', compositeId);
      if (existing) {
        const updated = { ...existing, ...priceData };
        await this.put('prices', { ...updated, id: compositeId });
      }
    } catch (error) {
      console.error('Error updating price:', error);
      throw error;
    }
  }

  async deletePrice(date: string, seller: string): Promise<void> {
    try {
      const compositeId = `${date}_${seller}`;
      await this.delete('prices', compositeId);
    } catch (error) {
      console.error('Error deleting price:', error);
      throw error;
    }
  }

  async clearPrices(): Promise<void> {
    try {
      await this.clear('prices');
    } catch (error) {
      console.error('Error clearing prices:', error);
      throw error;
    }
  }

  // Utility Methods
  private async updateMetadata(key: string, itemsCount: number, dataSize: number): Promise<void> {
    try {
      const metadata: Metadata = {
        key,
        lastUpdated: Date.now(),
        itemsCount,
        dataSize,
      };
      await this.put('metadata', metadata);
    } catch (error) {
      console.warn('Error updating metadata:', error);
    }
  }

  async getStorageStats(): Promise<{
    sellers: Record<ESeller, { products: number; categories: number; lastUpdated: number | null }>;
    general: { products: number; categories: number; lastUpdated: number | null };
    dishes: { dishes: number; categories: number; lastUpdated: number | null };
    totalEstimatedSize: string;
  }> {
    try {
      const sellers: Record<
        ESeller,
        { products: number; categories: number; lastUpdated: number | null }
      > = {
        [ESeller.MERCADONA]: { products: 0, categories: 0, lastUpdated: null },
        [ESeller.CARREFOUR]: { products: 0, categories: 0, lastUpdated: null },
        [ESeller.ANOTHER_SELLER]: { products: 0, categories: 0, lastUpdated: null },
      };

      // Get counts for each seller
      for (const seller of Object.values(ESeller)) {
        const stores = this.getSellerStoreNames(seller);
        const [productsCount, categoriesCount, metadata] = await Promise.all([
          this.count(stores.products),
          this.count(stores.categories),
          this.get<Metadata>('metadata', `${seller}_products`),
        ]);

        sellers[seller] = {
          products: productsCount,
          categories: categoriesCount,
          lastUpdated: metadata?.lastUpdated || null,
        };
      }

      // Get general products stats
      const [genericProductsCount, generalCategoriesCount, generalMetadata] = await Promise.all([
        this.count('generic_products'),
        this.count('generic_categories'),
        this.get<Metadata>('metadata', 'generic_products'),
      ]);

      // Get dishes stats
      const [dishesCount, dishCategoriesCount, dishesMetadata] = await Promise.all([
        this.count('dishes'),
        this.count('dish_categories'),
        this.get<Metadata>('metadata', 'dishes'),
      ]);

      const totalSize =
        (generalMetadata?.dataSize || 0) +
        (dishesMetadata?.dataSize || 0) +
        Object.values(sellers).reduce((sum, seller) => sum + (seller.lastUpdated ? 1 : 0), 0);

      return {
        sellers,
        general: {
          products: genericProductsCount,
          categories: generalCategoriesCount,
          lastUpdated: generalMetadata?.lastUpdated || null,
        },
        dishes: {
          dishes: dishesCount,
          categories: dishCategoriesCount,
          lastUpdated: dishesMetadata?.lastUpdated || null,
        },
        totalEstimatedSize: `${(totalSize / (1024 * 1024)).toFixed(2)} MB`,
      };
    } catch (error) {
      console.error('Error getting storage stats:', error);
      return {
        sellers: {
          [ESeller.MERCADONA]: { products: 0, categories: 0, lastUpdated: null },
          [ESeller.CARREFOUR]: { products: 0, categories: 0, lastUpdated: null },
          [ESeller.ANOTHER_SELLER]: { products: 0, categories: 0, lastUpdated: null },
        },
        general: { products: 0, categories: 0, lastUpdated: null },
        dishes: { dishes: 0, categories: 0, lastUpdated: null },
        totalEstimatedSize: '0 MB',
      };
    }
  }

  // Reset all data
  async resetAll(): Promise<void> {
    try {
      const storeNames = [
        'mercadona_products',
        'mercadona_categories',
        'carrefour_products',
        'carrefour_categories',
        'another_seller_products',
        'another_seller_categories',
        'generic_products',
        'generic_categories',
        'dishes',
        'dish_categories',
        'prices', // Added prices to reset
        'metadata',
      ];

      await Promise.all(storeNames.map(name => this.clear(name)));
    } catch (error) {
      console.error('Error resetting all data:', error);
      throw error;
    }
  }
}

export default CestaSmartDB;
