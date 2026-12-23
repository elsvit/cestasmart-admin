/**
 * @fileOverview Root App component
 */

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { persistor, store } from './store';
import AppRouter from './AppRouter';
import { initializeAppAction } from './store/auth';
import { databaseInitializer } from '~/services/indexDB/databaseInitializer';
import { getInitialSettingsAction } from '~/store/settings';
import { getInitialProductsAction } from '~/store/products';
import { getInitialGenericProductsAction } from '~/store/genericProducts';
import { getInitialDishesAction } from '~/store/dishes';
import { settingsStorage } from '~/services/localStorage';
import { AppDispatch, IReduxStore } from '~/store';
import { EProductsActions } from './store/products';
import { resetCatalogGate } from './store/products/initialLoadGate';
import { resetCatalogVersions } from '~/services/server/dataVersions';

import './app.scss';

const AppContent: React.FC = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isDatabaseReady, setIsDatabaseReady] = useState(false);
  const catalogRequestedRef = useRef(false);
  const dispatch = useDispatch<AppDispatch>();

  const isGetInitialProductsLoading = useSelector(
    (state: IReduxStore) => state.common.loading[EProductsActions.GET_INITIAL_PRODUCTS]
  );

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // First, ensure database is ready
        await databaseInitializer.initialize();
        setIsDatabaseReady(true);

        // Get settings from storage
        const storedSettings = await settingsStorage.getSettings();
        if (storedSettings) {
          dispatch(getInitialSettingsAction() as any);
        }

        // Use dispatch instead of direct service call
        dispatch(initializeAppAction() as any);

        // Dispatch actions to load initial data from IndexDB
        // These will trigger the sagas that handle the loading states
        if (!catalogRequestedRef.current && !isGetInitialProductsLoading) {
          catalogRequestedRef.current = true;
          resetCatalogGate();
          resetCatalogVersions();
          dispatch(getInitialProductsAction() as any);
          dispatch(getInitialGenericProductsAction() as any);
          dispatch(getInitialDishesAction() as any);
        }
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
      setIsInitialized(true);
    };

    initializeApp();
  }, [dispatch, isInitialized, isGetInitialProductsLoading]);

  // Show loading state while initializing
  if (!isInitialized || !isDatabaseReady) {
    return (
      <div className='app-initialization'>
        <div className='loading-spinner'>
          <div className='spinner'></div>
          <p>{!isDatabaseReady ? 'Initializing database...' : 'Loading your data...'}</p>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={null}>
      <div className='app'>
        <AppRouter
        //  history={history}
        />
      </div>
    </Suspense>
  );
};

const App = (): React.JSX.Element => {
  // const pathname = window?.location?.pathname || `/${ELang.en}`;
  // const pathLang = pathname.split('/')[1];
  // const currentLang = i18n.language;
  // if (LANGS.includes(pathLang) && pathLang !== currentLang) {
  //   i18n.changeLanguage(pathLang);
  // }

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppContent />
      </PersistGate>
    </Provider>
  );
};

export default App;
