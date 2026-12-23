import {
  IGetDishesAction,
  IGetInitialDishesAction,
  ISetDishesAction,
  ICreateDishAction,
  IAddDishSuccessAction,
  IUpdateDishAction,
  IUpdateDishSuccessAction,
  IRemoveDishAction,
  IRemoveDishSuccessAction,
  IUploadToServerAction,
  IResetDishesAction,
  DishesActions,
} from './types';
import { IDish } from '~/types/IDish';

// Action Creators
export const getDishesAction = (): IGetDishesAction => ({
  type: DishesActions.GET_DISHES,
  payload: undefined,
});

export const getInitialDishesAction = (): IGetInitialDishesAction => ({
  type: DishesActions.GET_INITIAL_DISHES,
  payload: undefined,
});

export const setDishesAction = (payload: ISetDishesAction['payload']): ISetDishesAction => ({
  type: DishesActions.SET_DISHES,
  payload,
});

export const createDishAction = (payload: ICreateDishAction['payload']): ICreateDishAction => ({
  type: DishesActions.CREATE_DISH,
  payload,
});

export const addDishSuccessAction = (
  payload: IAddDishSuccessAction['payload']
): IAddDishSuccessAction => ({
  type: DishesActions.CREATE_DISH_SUCCESS,
  payload,
});

export const updateDishAction = (payload: IDish): IUpdateDishAction => ({
  type: DishesActions.UPDATE_DISH,
  payload,
});

export const updateDishSuccessAction = (payload: IDish): IUpdateDishSuccessAction => ({
  type: DishesActions.UPDATE_DISH_SUCCESS,
  payload,
});

export const removeDishAction = (payload: string): IRemoveDishAction => ({
  type: DishesActions.REMOVE_DISH,
  payload,
});

export const removeDishSuccessAction = (payload: string): IRemoveDishSuccessAction => ({
  type: DishesActions.REMOVE_DISH_SUCCESS,
  payload,
});

export const uploadToServerAction = (): IUploadToServerAction => ({
  type: DishesActions.UPLOAD_TO_SERVER,
  payload: undefined,
});

// export const initializeCategoriesAction = (): IInitializeCategoriesAction => ({
//   type: DishesActions.INITIALIZE_CATEGORIES,
//   payload: undefined,
// });

export const resetDishesAction = (): IResetDishesAction => ({
  type: DishesActions.RESET,
  payload: undefined,
});
