import { Action } from 'redux';
import { EDishType, IDish } from '~/types/IDish';

// Actions Enum
export enum DishesActions {
  GET_DISHES = 'dishes/GET_DISHES',
  GET_INITIAL_DISHES = 'dishes/GET_INITIAL_DISHES',
  SET_DISHES = 'dishes/SET_DISHES',
  CREATE_DISH = 'dishes/CREATE_DISH',
  CREATE_DISH_SUCCESS = 'dishes/CREATE_DISH_SUCCESS',
  UPDATE_DISH = 'dishes/UPDATE_DISH',
  UPDATE_DISH_SUCCESS = 'dishes/UPDATE_DISH_SUCCESS',
  REMOVE_DISH = 'dishes/REMOVE_DISH',
  REMOVE_DISH_SUCCESS = 'dishes/REMOVE_DISH_SUCCESS',
  RESET = 'dishes/RESET',
  UPLOAD_TO_SERVER = 'dishes/UPLOAD_TO_SERVER',
  INITIALIZE_CATEGORIES = 'dishes/INITIALIZE_CATEGORIES',
}

export type DishesLoadableT =
  | typeof DishesActions.GET_DISHES
  | typeof DishesActions.GET_INITIAL_DISHES
  | typeof DishesActions.SET_DISHES
  | typeof DishesActions.CREATE_DISH
  | typeof DishesActions.UPDATE_DISH
  | typeof DishesActions.REMOVE_DISH
  | typeof DishesActions.RESET
  | typeof DishesActions.UPLOAD_TO_SERVER;

// Action Interfaces
export interface IGetDishesAction extends Action {
  type: typeof DishesActions.GET_DISHES;
  payload: void;
}

export interface IGetInitialDishesAction extends Action {
  type: typeof DishesActions.GET_INITIAL_DISHES;
  payload: void;
}

export interface ISetDishesAction extends Action {
  type: typeof DishesActions.SET_DISHES;
  payload: {
    [EDishType.DISH]: IDish[];
  };
}

export interface ICreateDishAction extends Action {
  type: typeof DishesActions.CREATE_DISH;
  payload: IDish;
}

export interface IAddDishSuccessAction extends Action {
  type: typeof DishesActions.CREATE_DISH_SUCCESS;
  payload: IDish;
}

export interface IUpdateDishAction extends Action {
  type: typeof DishesActions.UPDATE_DISH;
  payload: IDish;
}

export interface IUpdateDishSuccessAction extends Action {
  type: typeof DishesActions.UPDATE_DISH_SUCCESS;
  payload: IDish;
}

export interface IRemoveDishAction extends Action {
  type: typeof DishesActions.REMOVE_DISH;
  payload: string;
}

export interface IRemoveDishSuccessAction extends Action {
  type: typeof DishesActions.REMOVE_DISH_SUCCESS;
  payload: string;
}

export interface IResetDishesAction extends Action {
  type: typeof DishesActions.RESET;
  payload: void;
}

export interface IUploadToServerAction extends Action {
  type: typeof DishesActions.UPLOAD_TO_SERVER;
  payload: void;
}

export type DishesActionsT =
  | IGetInitialDishesAction
  | IGetDishesAction
  | ISetDishesAction
  | ICreateDishAction
  | IUpdateDishAction
  | IRemoveDishAction
  | IResetDishesAction
  | IUploadToServerAction;

// State Types
export interface IDishesState {
  [EDishType.DISH]: IDish[];
}

export type DishesStateT = IDishesState;

// Default State
export const DEFAULT_DISHES: IDishesState = {
  [EDishType.DISH]: [],
};
