import { ESeller } from './IProduct';
import { EAllergen, EMineral, EOtherElement, EStorageCondition, EVitamin } from '~/types/IElement';

export type IVitaminAmounts = Partial<Record<EVitamin, number | null>> | null;
export type IMineralAmounts = Partial<Record<EMineral, number | null>> | null;
export type IOtherElementAmounts = Partial<Record<EOtherElement, number | null>> | null;

export enum EGenericSeller {
  GENERIC_PRODUCTS = 'genericProducts',
}

export enum EGenericProductsTypes {
  CATEGORY = 'category',
  PRODUCT = 'product',
}

export interface IGenericMatchingProduct {
  seller: ESeller | EGenericSeller; // Allow both seller types
  id: string;
}

export interface IGenericProduct {
  id: string;
  name: string;
  description?: string;
  nameEn?: string;
  descriptionEn?: string;
  sizeFormat: string; // Make it required, not optional
  weightPerUnit?: number | null; // grams of 1 unit, when sizeFormat is ud or matching products use ud
  weightPer100ml?: number | null; // grams of 100ml, when sizeFormat is ml or matching products use ml
  image?: string;
  thumbnail?: string;
  matchingProducts?: IGenericMatchingProduct[]; // Change back to the correct type
  calories?: number | null; // per 100g or 100ml
  protein?: number | null; // per 100g or 100ml
  fat?: number | null;
  carbohydrates?: number | null;
  salt?: number | null;
  sugar?: number | null;
  fiber?: number | null;
  saturatedFat?: number | null;
  monounsaturatedFat?: number | null;
  polyunsaturatedFat?: number | null;
  cholesterol?: number | null;
  water?: number | null;
  vitamins?: IVitaminAmounts;
  minerals?: IMineralAmounts;
  otherElements?: IOtherElementAmounts;
  nutriScore?: string | null;
  totalDissolvedSolids?: number | null;
  allergens?: EAllergen[] | null;
  storageConditions?: EStorageCondition | null;
  rate?: number | null;
}

export interface IGenericProductCategory {
  id: string;
  name: string;
  nameEn?: string;
  categories?: IGenericProductCategory[];
  genericProductIds?: string[]; // generic products ids
  isNotFood?: boolean;
}

export interface IGenericProductCopy {
  seller: ESeller; // Change from EGenericSeller to ESeller
  productId: string;
}
