import { Action, Reducer } from 'redux';
import { put, takeEvery } from 'redux-saga/effects';

import { IError } from '~/types/IErrors';
import { ECommonActions } from '~/types/ICommon';
// import {UsersLoadableT} from '../users';
import { SettingsLoadableT } from '../settings';
import { ProductsLoadableT } from '../products';
import { GenericProductsLoadableT } from '../genericProducts';
import { DishesLoadableT } from '../dishes'; // Add dishes import
import { AuthLoadableT } from '../auth';

// Actions
export type ActionApiT =
  // | UsersLoadableT
  | AuthLoadableT
  | SettingsLoadableT
  | ProductsLoadableT
  | GenericProductsLoadableT
  | DishesLoadableT;

export interface IActionTypePayload {
  actionType: ActionApiT;
}

export interface IErrorPayload {
  actionType: ActionApiT;
  error?: IError;
  message?: string;
}

export interface ILoadingAction extends Action<ECommonActions.LOADING> {
  payload: IActionTypePayload;
}

export interface ILoadedAction extends Action<ECommonActions.LOADED> {
  payload: IActionTypePayload;
}

export interface IErrorAction extends Action<ECommonActions.ERROR> {
  payload: IErrorPayload;
}

export interface IResetAction extends Action<ECommonActions.RESET> {
  payload: IActionTypePayload;
}

export type IResetAllAction = Action<ECommonActions.RESET_ALL>;

export type CommonActionsT =
  | ILoadingAction
  | ILoadedAction
  | IErrorAction
  | IResetAction
  | IResetAllAction;

export const setLoading = ({ actionType }: IActionTypePayload): ILoadingAction => ({
  payload: { actionType },
  type: ECommonActions.LOADING,
});

export const setLoaded = ({ actionType }: IActionTypePayload): ILoadedAction => ({
  payload: { actionType },
  type: ECommonActions.LOADED,
});

export const setError = ({ actionType, error }: IErrorPayload): IErrorAction => ({
  payload: {
    actionType,
    error,
  },
  type: ECommonActions.ERROR,
});

export const resetCommonByTypeAction = ({ actionType }: IActionTypePayload): IResetAction => ({
  payload: { actionType },
  type: ECommonActions.RESET,
});

export const resetAllCommonAction = (): IResetAllAction => ({
  type: ECommonActions.RESET_ALL,
});

// Reducer
export interface ICommonState {
  error: IObjectDict<IError>;
  loaded: IBoolDict;
  loading: IBoolDict;
}

export type CommonStateT = Readonly<ICommonState>;

const initialState: CommonStateT = {
  error: {},
  loaded: {},
  loading: {},
};
const reducer: Reducer<CommonStateT> = (
  state: ICommonState = initialState,
  action: any //CommonActionsT, // TODO: fix any
) => {
  switch (action.type) {
    case ECommonActions.LOADING:
      return {
        error: {
          ...state.error,
          [action.payload.actionType]: null,
        },
        loaded: {
          ...state.loaded,
          [action.payload.actionType]: false,
        },
        loading: {
          ...state.loading,
          [action.payload.actionType]: true,
        },
      };

    case ECommonActions.LOADED:
      return {
        ...state,
        loaded: {
          ...state.loaded,
          [action.payload.actionType]: true,
        },
        loading: {
          ...state.loading,
          [action.payload.actionType]: false,
        },
      };

    case ECommonActions.ERROR: {
      return {
        ...state,
        error: {
          ...state.error,
          [action.payload.actionType]: action.payload.error,
        },
        loaded: {
          ...state.loaded,
          [action.payload.actionType]: false,
        },
        loading: {
          ...state.loading,
          [action.payload.actionType]: false,
        },
      };
    }

    case ECommonActions.RESET:
      return {
        ...state,
        error: {
          ...state.error,
          [action.payload.actionType]: null,
        },
        loaded: {
          ...state.loaded,
          [action.payload.actionType]: null,
        },
        loading: {
          ...state.loading,
          [action.payload.actionType]: null,
        },
      };

    case ECommonActions.RESET_ALL:
      return initialState;

    default:
      return state;
  }
};

export default reducer;

export function takeEveryDefault<V, R>(
  actionType: ActionApiT,
  fn: (val: V) => Promise<R>,
  // fn: (val: V) => Generator<any, R, any>,
  // eslint-disable-next-line
  action?: any,
  parse?: (val: R) => R
) {
  // eslint-disable-next-line
  function* commonSaga({ payload }: any) {
    try {
      yield put(setLoading({ actionType }));
      let res: R = yield fn(payload);
      if (action) {
        yield put(action(res));
      }
      yield put(setLoaded({ actionType }));
    } catch (error) {
      const message = (error as Error)?.message || `${actionType} Error`;
      yield put(
        setError({
          actionType,
          error: error as IError,
          message,
        })
      );
    }
  }

  return takeEvery(actionType, commonSaga);
}
