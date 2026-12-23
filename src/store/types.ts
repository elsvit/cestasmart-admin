import { AuthActionsT } from './auth';
import { ProductsActionsT } from './products';
import { SettingsActionsT } from './settings';
import { DishesActionsT } from './dishes';
import { GenericProductsActionsT } from './genericProducts';

export type AllStoreActions =
  | AuthActionsT
  | ProductsActionsT
  | SettingsActionsT
  | DishesActionsT
  | GenericProductsActionsT;
