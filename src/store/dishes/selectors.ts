import { createSelector } from 'reselect';
import { IReduxStore } from '~/store/store';
import { EDishType } from '~/types/IDish';

// Base selectors
const getDishesState = (state: IReduxStore) => state.dishes;

// Selector to get all dishes
export const getDishes = createSelector(
  [getDishesState],
  dishesState => dishesState[EDishType.DISH] || []
);

// Selector to get a specific dish by ID
export const getDishById = createSelector(
  [getDishes, (_, dishId: string) => dishId],
  (dishes, dishId) => dishes.find(dish => dish.id === dishId)
);
