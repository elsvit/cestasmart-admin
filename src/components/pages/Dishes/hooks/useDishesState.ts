import { useSelector } from 'react-redux';
import { IReduxStore } from '~/store/store';
import { EDishType } from '~/types/IDish';
import { IDishesState } from '~/store/dishes';

export const useDishesState = () => {
  const dishesState = useSelector((state: IReduxStore) => state.dishes) as IDishesState | undefined;
  const productsState = useSelector((state: IReduxStore) => state.products);
  const genericProducts = useSelector((state: IReduxStore) => state.genericProducts);
  const dishesList = dishesState?.[EDishType.DISH] || [];

  return {
    dishesState,
    productsState,
    genericProducts,
    dishesList,
  };
};
