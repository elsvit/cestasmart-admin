import { ESeller, EGenericSeller } from '~/types';
import { IDishSK } from '~/types/IDish';

export interface IDishServer extends Omit<IDishSK, 'products'> {
  created_at: string;
  updated_at: string;
}

export interface IDishServerRow extends IDishServer {
  id: string;
  name: string;
}

export interface IDishServerInsert extends Partial<IDishServer> {
  name: string;
}

export interface IDishServerUpdate extends Partial<IDishServer> {
  name: string;
}

export interface IDatabaseDishes {
  Row: IDishServerRow;
  Insert: IDishServerInsert;
  Update: IDishServerUpdate;
}

export interface IDatabaseDishProductServer {
  dish_id: string;
  product_id: string;
  seller: ESeller | EGenericSeller;
  size?: number;
  size_format?: string;
  created_at: string;
  updated_at: string;
}
export interface IDatabaseDishProducts {
  Row: IDatabaseDishProductServer;
  Insert: IDatabaseDishProductServer;
  Update: IDatabaseDishProductServer;
}
