import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/es/storage';
import { BASE_URL } from '~/constants/config';

import { initApiServices } from '~/services/api';
import common from './common';
import settings, { sagas as settingsSagas } from './settings';
import products, { sagas as productsSagas } from './products';
import dishes, { sagas as dishesSagas } from './dishes';
import genericProducts, { sagas as genericProductsSagas } from './genericProducts';
import auth, { sagas as authSagas } from './auth';

export const api = initApiServices(BASE_URL);

const sagaMiddleware = createSagaMiddleware();

// Add this middleware to log all actions
// TODO: Remove this middleware
const actionLogger = (store: any) => (next: any) => (action: any) => {
  const result = next(action);

  return result;
};

// Persist settings, products, and dishes for complete data persistence
const persistedSettings = persistReducer(
  {
    key: 'settings',
    storage,
  },
  settings
);

// Remove these persistReducer wrappers
const store = configureStore({
  reducer: {
    auth,
    common,
    settings: persistedSettings, // Keep settings in localStorage (smaller data)
    products, // Remove persistence - use IndexedDB only
    dishes,
    genericProducts,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      thunk: false,
      serializableCheck: {
        ignoredActions: [
          FLUSH,
          REHYDRATE,
          PAUSE,
          PERSIST,
          PURGE,
          REGISTER,
          'persist/PERSIST',
          'persist/REHYDRATE',
        ],
      },
    }).concat(sagaMiddleware, actionLogger),
  devTools: true,
});

// Create persistor
export const persistor = persistStore(store);

// Run sagas with API parameter
sagaMiddleware.run(authSagas);
sagaMiddleware.run(settingsSagas);
sagaMiddleware.run(productsSagas);
sagaMiddleware.run(dishesSagas);
sagaMiddleware.run(genericProductsSagas);

// Types
export type IReduxStore = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

if (typeof window !== 'undefined') {
  (window as Window & { __CESTA_STORE__?: typeof store }).__CESTA_STORE__ = store;
}

export default store;
