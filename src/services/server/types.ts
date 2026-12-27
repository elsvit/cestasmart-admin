import { ESeller, IProduct } from '~/types/IProduct';
import {
  IDatabaseMercadonaCategories,
  IDatabaseMercadonaProducts,
  IDatabaseMercadonaCategoryProducts,
} from './mercadona/types';
import {
  IDatabaseCarrefourCategories,
  IDatabaseCarrefourCategoryProducts,
  IDatabaseCarrefourProducts,
} from './carrefour/types';
import {
  IDatabaseGenericCategories,
  IDatabaseGenericCategoryProducts,
  IDatabaseGenericProductMatching,
  IDatabaseGenericProducts,
} from './genericProducts/types';
import { IDatabaseDishProducts, IDatabaseDishes } from './dishes/types';
import { IDishSK } from '~/types/IDish';
import { ICarrefourProductPriceJSON } from '~/types/ICarrefour';
import { IMineralAmounts, IOtherElementAmounts, IVitaminAmounts } from '~/types/IGenericProduct';

export interface ICategoryServerBase {
  id: string;
  parent_id: string | null;
  order_index: number;
  is_not_food: boolean;
  created_at: string;
  updated_at: string;
}

export interface ICategoryServerRow extends ICategoryServerBase {
  name: string;
  name_en?: string;
}

export interface ICategoryServerInsert extends Partial<ICategoryServerBase> {
  name: string;
  name_en?: string;
}

export interface ICategoryServerUpdate extends Partial<ICategoryServerBase> {
  name: string;
  name_en?: string;
}

export interface IProductServer extends IProduct {
  created_at: string;
  updated_at: string;
}

// Database row type - what Server actually returns
export interface IProductServerRow extends IProductServer {
  id: string;
  name: string;
}

// Database insert type - what you send to Server
export interface IProductServerInsert extends Partial<IProductServer> {
  name: string;
}

// Database update type - what you send for updates
export interface IProductServerUpdate extends Partial<IProductServer> {
  name?: string;
}

// Database response type - handles null values from database
export interface IProductServerResponse {
  id: string;
  name: string;
  description: string | null;
  brand: string | null;
  quantity: number | null;
  packaging: string | null;
  size_format: string | null;
  size: number | null;
  image: string | null;
  thumbnail: string | null;
  images: string[] | null;
  product_link: string | null;
  price: number | null;
  price_per_unit: number | null;
  seller: string | null;
  protein: number | null;
  fat: number | null;
  carbohydrates: number | null;
  calories: number | null;
  calories_per_100g: number | null;
  salt: number | null;
  sugar: number | null;
  fiber: number | null;
  saturated_fat: number | null;
  monounsaturated_fat: number | null;
  polyunsaturated_fat: number | null;
  cholesterol: number | null;
  sodium: number | null;
  vitamins: string[] | null;
  minerals: string[] | null;
  nutri_score: string | null;
  total_dissolved_solids: number | null;
  allergens: string[] | null;
  storage_conditions: string | null;
  date: string | null;
  is_disabled: boolean | null;
  category_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ICategoryProductServerRow {
  category_id: string;
  product_id: string;
}

export interface ICategoryProductServerInsert {
  category_id: string;
  product_id: string;
}

export interface ICategoryProductServerUpdate {
  category_id?: string;
  product_id?: string;
}

export interface IGenericProductServer {
  id: string;
  name: string;
  description?: string | null;
  name_en?: string | null;
  description_en?: string | null;
  size_format: string;
  weight_per_unit?: number | null;
  weight_per_100ml?: number | null;
  image?: string | null;
  thumbnail?: string | null;
  created_at: string;
  updated_at: string;
  calories?: number | null;
  protein?: number | null;
  fat?: number | null;
  carbohydrates?: number | null;
  salt?: number | null;
  sugar?: number | null;
  fiber?: number | null;
  saturated_fat?: number | null;
  monounsaturated_fat?: number | null;
  polyunsaturated_fat?: number | null;
  cholesterol?: number | null;
  water?: number | null;
  vitamins?: IVitaminAmounts;
  minerals?: IMineralAmounts;
  otherElements?: IOtherElementAmounts;
  nutri_score?: string | null;
  total_dissolved_solids?: number | null;
  allergens?: string[] | null;
  storage_conditions?: string | null;
  rate?: number | null;

}

export interface IDishServer extends IDishSK {
  created_at?: string;
  updated_at?: string;
}

export interface IPricesServer {
  date: string;
  seller: ESeller;
  total_products: number;
  prices: {
    [key: string]: number; // productId: price
  };
  created_at?: string;
  updated_at?: string;
}

// Add proper Row, Insert, and Update types for prices
export interface IPricesServerRow extends IPricesServer {
  date: string;
  seller: ESeller;
  total_products: number;
  prices: {
    [key: string]: number;
  };
  created_at: string;
  updated_at: string;
}

export interface IPricesServerInsert extends Partial<IPricesServer> {
  date: string;
  seller: ESeller;
  total_products: number;
  prices: {
    [key: string]: number;
  };
}

export interface IPricesServerUpdate extends Partial<IPricesServer> {
  date?: string;
  seller?: ESeller;
  total_products?: number;
  prices?: {
    [key: string]: number;
  };
}

// Database types - you can generate these from your Server dashboard
export interface Database {
  public: {
    Tables: {
      // ESeller.Mercadona Tables
      mercadona_categories: IDatabaseMercadonaCategories;
      mercadona_products: IDatabaseMercadonaProducts;
      mercadona_category_products: IDatabaseMercadonaCategoryProducts;

      // Carrefour Tables (same structure as Mercadona)
      carrefour_categories: IDatabaseCarrefourCategories;
      carrefour_products: IDatabaseCarrefourProducts;
      carrefour_category_products: IDatabaseCarrefourCategoryProducts;

      // Generic Products Tables
      generic_categories: IDatabaseGenericCategories;
      generic_products: IDatabaseGenericProducts;
      generic_product_matching: IDatabaseGenericProductMatching;
      generic_category_products: IDatabaseGenericCategoryProducts;

      // Dishes Tables - remove the category-related tables
      dishes: IDatabaseDishes;
      dish_products: IDatabaseDishProducts;

      // Prices Tables - fix the structure
      prices: {
        Row: IPricesServerRow;
        Insert: IPricesServerInsert;
        Update: IPricesServerUpdate;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
