import {
  ECourse,
  ECuisine,
  EDietaryCategory,
  EDishDifficulty,
  EPreparationMethod,
  EMealTime,
} from '~/types/IDish';

export interface DishFilterData {
  name?: string;
  course?: ECourse[];
  cuisine?: ECuisine[];
  preparationMethod?: EPreparationMethod[];
  dietaryCategory?: EDietaryCategory[];
  mealTime?: EMealTime;
  difficulty?: EDishDifficulty[];
  prepTimeRange?: {
    min?: number;
    max?: number;
  };
  cookTimeRange?: {
    min?: number;
    max?: number;
  };
  ratingRange?: {
    min?: number;
    max?: number;
  };
  tags?: string[];
  hasImage?: boolean;
  hasRecipe?: boolean;
  isDisabled?: boolean;
}

export interface DishFilterModalProps {
  open: boolean;
  onClose: () => void;
  onApplyFilters: (filters: DishFilterData) => void;
  initialFilters?: DishFilterData;
}

export interface FilterOption {
  id: string;
  name: string;
  examples?: string[];
}
