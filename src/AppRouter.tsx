/**
 * @fileOverview Routers
 */

// import {ConnectedRouter} from 'connected-react-router';
// import {History} from 'history';
import React from 'react';
import {
  Navigate,
  Route,
  Routes,
  // RouteProps,
  BrowserRouter,
} from 'react-router-dom';

import i18n from '~/services/i18n';
import {
  // CheckPage,
  HomePage,
  DishesPage,
  ProductsPage,
  // UserProfileAddPage,
  // UserProfileEditPage,
  // SettingsPage,
  // StatisticsPage,
  // InfoPage,
  // Contacts,
} from './components/pages';
import { Drawer } from './components/blocks/Drawer/Drawer';

import { ROUTES } from './constants';
import { ELang } from '~/types/ILang';

/* interface IOwnProps extends RouteProps {
  history: History;
}*/

// type IRouterProps = IOwnProps;

const AppRouter = (): React.JSX.Element => {
  // const AppRouter = ({history}: IRouterProps): JSX.Element => {
  const lang = i18n.language || ELang.en;
  const baseURL = lang === ELang.en ? '' : lang;

  return (
    // <ConnectedRouter history={history}>
    <BrowserRouter basename={baseURL}>
      <Drawer>
        <Routes>
          {/* <Route path={ROUTES.CHECK} element={<CheckPage />} /> */}
          <Route path={ROUTES.HOME} element={<HomePage />} />
          <Route path={ROUTES.DISHES} element={<DishesPage />} />
          <Route path={ROUTES.PRODUCTS} element={<ProductsPage />} />
          {/* <Route path={`${ROUTES.PROFILE}/:id/edit`} element={<UserProfileEditPage/>} /> */}
          {/* <Route path={ROUTES.SETTINGS} element={<SettingsPage/>} /> */}
          {/* <Route path={ROUTES.INFO} element={<InfoPage />} /> */}
          {/* <Route path={ROUTES.CONTACTS} element={<Contacts/>} /> */}
          <Route path='*' element={<Navigate to={ROUTES.HOME} replace />} />
        </Routes>
      </Drawer>
    </BrowserRouter>
    // </ConnectedRouter>
  );
};

export default AppRouter;
