import { Reducer, AnyAction } from 'redux';

import { ISettings, Lang } from '~/types';
import { takeEveryDefault } from '~/store/common';
import { settingsStorage } from '~/services/localStorage';

// Actions
export enum SettingsActions {
  GET_SETTINGS = 'settings/GET_SETTINGS',
  GET_INITIAL_SETTINGS = 'settings/GET_INITIAL_SETTINGS',
  SET_SETTINGS = 'settings/SET_SETTINGS',
  RESET = 'settings/RESET',
}

export type SettingsLoadableT =
  | typeof SettingsActions.GET_SETTINGS
  | typeof SettingsActions.GET_INITIAL_SETTINGS
  | typeof SettingsActions.SET_SETTINGS
  | typeof SettingsActions.RESET;

export interface IGetSettingsAction {
  type: typeof SettingsActions.GET_SETTINGS;
  [key: string]: any; // Add index signature for Redux compatibility
}

export interface IGetInitialSettingsAction {
  type: typeof SettingsActions.GET_INITIAL_SETTINGS;
  [key: string]: any; // Add index signature for Redux compatibility
}

export interface ISetSettingsAction {
  type: typeof SettingsActions.SET_SETTINGS;
  payload: ISettings;
  [key: string]: any; // Add index signature for Redux compatibility
}

interface IResetSettingsAction {
  type: typeof SettingsActions.RESET;
  [key: string]: any; // Add index signature for Redux compatibility
}

export type SettingsActionsT =
  | IGetSettingsAction
  | IGetInitialSettingsAction
  | ISetSettingsAction
  | IResetSettingsAction;

export const getSettingsAction = (): IGetSettingsAction => ({
  type: SettingsActions.GET_SETTINGS,
});

export const getInitialSettingsAction = (): IGetInitialSettingsAction => ({
  type: SettingsActions.GET_INITIAL_SETTINGS,
});

export const setSettingsAction = (payload: ISettings): ISetSettingsAction => ({
  type: SettingsActions.SET_SETTINGS,
  payload,
});

export const resetSettingsAction = (): IResetSettingsAction => ({
  type: SettingsActions.RESET,
});

// Sagas
export function* sagas(): Generator {
  yield takeEveryDefault<null, any>(
    SettingsActions.GET_INITIAL_SETTINGS,
    settingsStorage.getSettings,
    setSettingsAction
  );
  // yield takeEveryDefault<null, Maybe<ISettings>>(
  //   SettingsActions.GET_SETTINGS,
  //   settingsStorage.getSettings,
  //   setSettingsAction,
  // );
  // yield takeEveryDefault<ISettings, void>(
  //   SettingsActions.SET_SETTINGS,
  //   settingsStorage.setSettings,
  // );
  // yield takeEveryDefault<null, void>(SettingsActions.RESET, settingsStorage.resetSettings);
}

// Reducer
export interface ISettingsState extends ISettings {}

export const DEFAULT_SETTINGS: ISettingsState = {
  lang: Lang.ES,
};

export type SettingsStateT = Readonly<ISettingsState>;

const initialState: ISettingsState = { ...DEFAULT_SETTINGS };

const reducer: Reducer<SettingsStateT, AnyAction> = (
  state: SettingsStateT = initialState,
  action: AnyAction
) => {
  switch (action.type) {
    case SettingsActions.SET_SETTINGS:
      return {
        ...state,
        ...action.payload,
      };

    case SettingsActions.RESET:
      return initialState;

    default:
      return state;
  }
};

export default reducer;
