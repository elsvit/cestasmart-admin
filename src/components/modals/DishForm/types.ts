import {
  ECourse,
  ECuisine,
  EDietaryCategory,
  EDishDifficulty,
  EPreparationMethod,
  EMealTime,
  IDish,
} from '~/types/IDish';
import { ESeller } from '~/types/IProduct';
import { EGenericSeller } from '~/types/IGenericProduct';
import { ESizeFormat } from '~/types/ISizes';
import { EAllergen } from '~/types/IElement';

export interface SelectedProduct {
  id: string;
  seller?: ESeller;
  genericSeller?: EGenericSeller;
  size: number;
  sizeFormat: ESizeFormat;
  // name: string;
}

export interface SelectedProductForView {
  id: string;
  seller?: ESeller;
  genericSeller?: EGenericSeller;
  genericProductsSellers?: (ESeller | EGenericSeller)[];

  image?: string;
  name: string;
  sizeFormat: ESizeFormat;
  unitSize: number; // e.g. 100 for 'g' or 1 for 'ud'
  size: number;

  pricePerUnit?: number;
  caloriesPerUnit?: number;
  proteinPerUnit?: number;
  fatPerUnit?: number;
  carbohydratesPerUnit?: number;
  weightPerUnit?: number | null;
  weightPer100ml?: number | null;

  allergens: EAllergen[];
}

export interface DishFormModalProps {
  open: boolean;
  onClose: () => void;
  mode: 'add' | 'edit';
  dish?: IDish | null;
}

export interface DishFormData {
  name: string;
  description?: string;
  recipe?: string;
  nameEn?: string;
  descriptionEn?: string;
  recipeEn?: string;
  course?: ECourse;
  cuisine?: ECuisine;
  preparationMethod?: EPreparationMethod;
  dietaryCategory?: EDietaryCategory;
  mealTime?: EMealTime;
  difficulty?: EDishDifficulty;
  image?: string;
  thumbnail?: string;
  prepTime?: number;
  cookTime?: number;
  minPortions?: number; // minimum number of dishes to be made
  expirationTime?: number; // in hours
  rating?: number;
  tags?: string[];
  isDisabled?: boolean;
}
