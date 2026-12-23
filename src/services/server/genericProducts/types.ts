import {
  ICategoryProductServerInsert,
  ICategoryProductServerRow,
  ICategoryProductServerUpdate,
  ICategoryServerRow,
  ICategoryServerInsert,
  ICategoryServerUpdate,
  IGenericProductServer,
} from '../types';

export interface IDatabaseGenericCategories {
  Row: ICategoryServerRow;
  Insert: ICategoryServerInsert;
  Update: ICategoryServerUpdate;
}

export interface IDatabaseGenericProduct {
  Row: IGenericProductServer;
  Insert: IGenericProductServer;
  Update: IGenericProductServer;
}

export interface IDatabaseGenericProducts {
  Row: IGenericProductServer;
  Insert: Partial<IGenericProductServer> & {
    name: string;
    size_format: string;
  };
  Update: Partial<IGenericProductServer>;
}

export interface IDatabaseGenericProductMatching {
  Row: {
    generic_product_id: string;
    seller: string;
    seller_product_id: string;
    created_at?: string;
    updated_at?: string;
  };
  Insert: {
    generic_product_id: string;
    seller: string;
    seller_product_id: string;
    created_at?: string;
    updated_at?: string;
  };
  Update: {
    generic_product_id?: string;
    seller?: string;
    seller_product_id?: string;
    created_at?: string;
    updated_at?: string;
  };
}

export interface IDatabaseGenericCategoryProducts {
  Row: ICategoryProductServerRow;
  Insert: ICategoryProductServerInsert;
  Update: ICategoryProductServerUpdate;
}
