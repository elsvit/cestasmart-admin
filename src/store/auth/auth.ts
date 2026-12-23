import { Reducer, AnyAction } from 'redux';
import { takeEveryDefault } from '~/store/common';
import { initializeAppFromStorage } from '~/services/initialization';
import store from '~/store/store';
import { EAuthActions } from '~/types/IAuth';
import { ELang } from '~/types/ILang';

// Actions
export type AuthLoadableT = EAuthActions.INITIALIZE_APP;

export interface IInitializeAppAction {
  type: typeof EAuthActions.INITIALIZE_APP;
  [key: string]: any;
}

export type AuthActionsT = IInitializeAppAction;

export const initializeAppAction = (): IInitializeAppAction => ({
  type: EAuthActions.INITIALIZE_APP,
});

// Sagas
export function* sagas(): Generator {
  // yield takeEveryDefault<null, void>(EAuthActions.INITIALIZE_APP, () =>
  //   initializeAppFromStorage(store)
  // );
}

// Reducer
export interface IAuthState {
  isInitialized: boolean;
  lang: ELang;
}

export type AuthStateT = Readonly<IAuthState>;

const initialState: AuthStateT = {
  isInitialized: false,
  lang: ELang.es,
};

const reducer: Reducer<AuthStateT, AnyAction> = (
  state: AuthStateT = initialState,
  action: AnyAction
) => {
  switch (action.type) {
    case EAuthActions.INITIALIZE_APP:
      return {
        ...state,
        isInitialized: true,
      };

    default:
      return state;
  }
};

export default reducer;
