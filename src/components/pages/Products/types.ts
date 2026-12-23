import { EPackaging, ESizeFormat, EUdSizeFormat } from '~/types/ISizes';
import { EVitamin, EMineral, EAllergen } from '~/types/IElement';

// Interface for copied product data with enum types
export interface CopiedProductData {
  seller?: string;
  name?: string;
  brand?: string;
  quantity?: number;
  packaging?: EPackaging;
  sizeFormat?: ESizeFormat;
  size?: number;
  udSizeFormat?: EUdSizeFormat;
  udSize?: number;
  image?: string;
  thumbnail?: string;
  price?: number;
  protein?: number;
  fat?: number;
  carbohydrates?: number;
  calories?: number;
  salt?: number;
  sugar?: number;
  fiber?: number;
  saturatedFat?: number;
  monounsaturatedFat?: number;
  polyunsaturatedFat?: number;
  cholesterol?: number;
  sodium?: number;
  vitamins?: EVitamin[];
  minerals?: EMineral[];
  allergens?: EAllergen[];
  storageConditions?: string;
}
