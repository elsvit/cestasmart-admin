import { Reducer, AnyAction } from 'redux';
import {
  ISetDishesAction,
  IUpdateDishAction,
  IRemoveDishAction,
  DishesActions,
  DEFAULT_DISHES,
  IDishesState,
  DishesStateT,
  IAddDishSuccessAction,
} from './types';
import { EDishType } from '~/types/IDish';

// Utility function to ensure dishes array has no duplicates
// const ensureUniqueDishes = (dishes: string[] | undefined): string[] => {
//   if (!dishes) return [];
//   return Array.from(new Set(dishes));
// };

// Reducer
const reducer: Reducer<DishesStateT, AnyAction> = (
  state: DishesStateT = DEFAULT_DISHES,
  action: AnyAction
): IDishesState => {
  switch (action.type) {
    case DishesActions.SET_DISHES:
      return {
        ...state,
        [EDishType.DISH]: (action as ISetDishesAction).payload[EDishType.DISH],
      };

    case DishesActions.CREATE_DISH_SUCCESS: {
      const dish = (action as IAddDishSuccessAction).payload;

      return {
        ...state,
        [EDishType.DISH]: [...state[EDishType.DISH], dish],
      };
    }

    case DishesActions.UPDATE_DISH_SUCCESS: {
      const dish = (action as IUpdateDishAction).payload;
      const updatedDishes = state[EDishType.DISH].map(existingDish => {
        if (existingDish.id === dish.id) {
          return { ...existingDish, ...dish };
        }
        return existingDish;
      });
      return {
        ...state,
        [EDishType.DISH]: updatedDishes,
      };
    }

    case DishesActions.REMOVE_DISH_SUCCESS: {
      const dishId = (action as IRemoveDishAction).payload;
      const filteredDishes = state[EDishType.DISH].filter(
        dish => dish.id.toString() !== dishId.toString()
      );
      return {
        ...state,
        [EDishType.DISH]: filteredDishes,
      };
    }

    case DishesActions.RESET:
      return DEFAULT_DISHES;

    default:
      return state;
  }
};

export default reducer;
