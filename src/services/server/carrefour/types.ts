import {
  ICategoryProductServerInsert,
  ICategoryProductServerRow,
  ICategoryProductServerUpdate,
  IProductServerInsert,
  IProductServerRow,
  IProductServerUpdate,
  IProductServerResponse,
  ICategoryServerRow,
  ICategoryServerInsert,
  ICategoryServerUpdate,
} from '../types';

export interface IDatabaseCarrefourCategories {
  Row: ICategoryServerRow;
  Insert: ICategoryServerInsert;
  Update: ICategoryServerUpdate;
}

export interface IDatabaseCarrefourProducts {
  Row: IProductServerResponse; // Use the response type that handles nulls
  Insert: IProductServerInsert;
  Update: IProductServerUpdate;
}

export interface IDatabaseCarrefourCategoryProducts {
  Row: ICategoryProductServerRow;
  Insert: ICategoryProductServerInsert;
  Update: ICategoryProductServerUpdate;
}
