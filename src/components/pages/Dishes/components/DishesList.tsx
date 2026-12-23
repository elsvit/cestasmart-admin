import React from 'react';
import { SimpleTreeView } from '@mui/x-tree-view';
import { useTranslation } from 'react-i18next';
import { IDish } from '~/types/IDish';
import { DishItem } from './DishItem';
import { useDishesNutrition } from '../hooks/useDishesNutrition';

interface DishesTreeViewProps {
  dishesList: IDish[];
  productsState: any;
  genericProducts: any;
  onCreateDish: () => void;
  onDeleteDish: (dish: IDish) => void;
  onDuplicateDish: (dish: IDish) => void;
  onEditDish: (dish: IDish) => void;
}

export const DishesList: React.FC<DishesTreeViewProps> = ({
  dishesList,
  productsState,
  genericProducts,
  onCreateDish,
  onDeleteDish,
  onDuplicateDish,
  onEditDish,
}) => {
  const { t } = useTranslation();
  const { calculateDishNutrition } = useDishesNutrition(productsState, genericProducts);

  const renderDishItem = (dish: IDish) => {
    const nutrition = calculateDishNutrition(dish);

    return (
      <DishItem
        key={dish.id}
        dish={dish}
        nutrition={nutrition}
        onDeleteDish={onDeleteDish}
        onDuplicateDish={onDuplicateDish}
        onEditDish={onEditDish}
      />
    );
  };

  return (
    <SimpleTreeView
    // defaultExpandedItems={['main-category-by-course']}
    >
      {dishesList.map(dish => renderDishItem(dish))}
    </SimpleTreeView>
  );
};
