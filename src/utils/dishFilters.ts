import { IDish } from '~/types/IDish';
import { DishFilterData } from '~/components/modals/DishFilter/types';

export const applyDishFilters = (dishes: IDish[], filters: DishFilterData): IDish[] => {
  return dishes.filter(dish => {
    // Name filter
    if (filters.name && !dish.name.toLowerCase().includes(filters.name.toLowerCase())) {
      return false;
    }

    // Course filter - now handles arrays
    if (filters.course && filters.course.length > 0) {
      if (!dish.course || !filters.course.includes(dish.course)) {
        return false;
      }
    }

    // Cuisine filter - now handles arrays
    if (filters.cuisine && filters.cuisine.length > 0) {
      if (!dish.cuisine || !filters.cuisine.includes(dish.cuisine)) {
        return false;
      }
    }

    // Preparation method filter - now handles arrays
    if (filters.preparationMethod && filters.preparationMethod.length > 0) {
      if (!dish.preparationMethod || !filters.preparationMethod.includes(dish.preparationMethod)) {
        return false;
      }
    }

    // Dietary category filter - now handles arrays
    if (filters.dietaryCategory && filters.dietaryCategory.length > 0) {
      if (!dish.dietaryCategory || !filters.dietaryCategory.includes(dish.dietaryCategory)) {
        return false;
      }
    }

    // Meal time filter
    if (filters.mealTime && dish.mealTime !== filters.mealTime) {
      return false;
    }

    // Difficulty filter - now handles arrays
    if (filters.difficulty && filters.difficulty.length > 0) {
      if (!dish.difficulty || !filters.difficulty.includes(dish.difficulty)) {
        return false;
      }
    }

    // Prep time range filter
    if (filters.prepTimeRange) {
      const prepTime = dish.prepTime || 0;
      if (filters.prepTimeRange.min !== undefined && prepTime < filters.prepTimeRange.min) {
        return false;
      }
      if (filters.prepTimeRange.max !== undefined && prepTime > filters.prepTimeRange.max) {
        return false;
      }
    }

    // Cook time range filter
    if (filters.cookTimeRange) {
      const cookTime = dish.cookTime || 0;
      if (filters.cookTimeRange.min !== undefined && cookTime < filters.cookTimeRange.min) {
        return false;
      }
      if (filters.cookTimeRange.max !== undefined && cookTime > filters.cookTimeRange.max) {
        return false;
      }
    }

    // Rating range filter
    if (filters.ratingRange) {
      const rating = dish.rating || 0;
      if (filters.ratingRange.min !== undefined && rating < filters.ratingRange.min) {
        return false;
      }
      if (filters.ratingRange.max !== undefined && rating > filters.ratingRange.max) {
        return false;
      }
    }

    // Tags filter
    if (filters.tags && filters.tags.length > 0) {
      const dishTags = dish.tags || [];
      const hasMatchingTag = filters.tags.some(filterTag =>
        dishTags.some(dishTag => dishTag.toLowerCase().includes(filterTag.toLowerCase()))
      );
      if (!hasMatchingTag) {
        return false;
      }
    }

    // Has image filter
    if (filters.hasImage && !dish.image) {
      return false;
    }

    // Has recipe filter
    if (filters.hasRecipe && !dish.recipe) {
      return false;
    }

    // Is disabled filter
    if (filters.isDisabled !== undefined) {
      if (filters.isDisabled && !dish.isDisabled) {
        return false;
      }
      if (!filters.isDisabled && dish.isDisabled) {
        return false;
      }
    }

    return true;
  });
};
