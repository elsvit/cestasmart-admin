import {
  IGenericProduct,
  IGenericMatchingProduct,
  IMineralAmounts,
  IOtherElementAmounts,
  IVitaminAmounts,
} from '~/types/IGenericProduct';
import { ESizeFormat } from '~/types/ISizes';
import { EAllergen, EStorageCondition } from '~/types';

export interface GenericProductFormProps {
  product?: IGenericProduct;
  onSubmit: (formData: ProductFormData) => void;
  onCancel: () => void;
  onFormChange?: () => void;
  submitButtonText?: string;
  cancelButtonText?: string;
  readOnlyMatchingProducts?: boolean; // New prop for read-only mode
  hideButtons?: boolean; // New prop to hide form buttons when used in modal
  enableAiImage?: boolean;
}

export interface IGenericMatchingProductWithDetails extends IGenericMatchingProduct {
  quantity?: number;
  size?: number;
  sizeFormat?: string;
}

export interface ProductFormData {
  id: string;
  name: string;
  description: string;
  nameEn?: string;
  descriptionEn?: string;
  sizeFormat: ESizeFormat;
  weightPerUnit?: number | null;
  weightPer100ml?: number | null;
  matchingProducts: IGenericMatchingProductWithDetails[];
  image?: string;
  thumbnail?: string;
  calories?: number | null;
  protein?: number | null;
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
  allergens?: EAllergen[] | null;
  storageConditions?: EStorageCondition | null;
  rate?: number | null;
}

export interface FormErrors {
  name?: string;
  description?: string;
  nameEn?: string;
  descriptionEn?: string;
  sizeFormat?: string;
  matchingProducts?: string;
  weightPerUnit?: string;
  weightPer100ml?: string;
}
