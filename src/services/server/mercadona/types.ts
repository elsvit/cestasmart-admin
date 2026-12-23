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

export interface IDatabaseMercadonaCategories {
  Row: ICategoryServerRow;
  Insert: ICategoryServerInsert;
  Update: ICategoryServerUpdate;
}

export interface IDatabaseMercadonaProducts {
  Row: IProductServerResponse; // Use the response type that handles nulls
  Insert: IProductServerInsert;
  Update: IProductServerUpdate;
}

export interface IDatabaseMercadonaCategoryProducts {
  Row: ICategoryProductServerRow;
  Insert: ICategoryProductServerInsert;
  Update: ICategoryProductServerUpdate;
}
