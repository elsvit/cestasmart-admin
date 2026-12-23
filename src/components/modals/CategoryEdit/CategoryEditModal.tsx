import React, { useMemo } from 'react';
import { Button } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import { ESeller, IProductCategory } from '~/types/IProduct';
import { updateCategoryAction } from '~/store/products';
import { AppDispatch, IReduxStore } from '~/store/store';
import { CategoryForm, CategoryFormData } from '../CategoryForm/index';
import { CommonDialog } from '../CommonDialog';
import './updateCategoryModal.scss';
import { getSellerDisplayName } from '~/utils/sellers';

interface CategoryEditModalProps {
  open: boolean;
  onClose: () => void;
  seller: ESeller;
  id: string;
}

export const CategoryEditModal: React.FC<CategoryEditModalProps> = ({
  open,
  onClose,
  seller,
  id,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  const productsState = useSelector((state: IReduxStore) => state.products);
  const categories = useMemo(() => productsState[seller]?.category || [], [productsState, seller]);

  // Find the category to update - memoized to avoid recalculation on every render
  const categoryToUpdate = useMemo(() => {
    const findCategoryById = (
      categories: IProductCategory[],
      targetId: string
    ): IProductCategory | null => {
      for (const category of categories) {
        if (category.id.toString() === targetId) {
          return category;
        }
        if (category.categories && category.categories.length > 0) {
          const found = findCategoryById(category.categories, targetId);
          if (found) return found;
        }
      }
      return null;
    };

    return findCategoryById(categories, id);
  }, [categories, id]);

  const handleSubmit = (formData: CategoryFormData) => {
    dispatch(
      updateCategoryAction({
        seller,
        categoryId: id,
        updates: {
          name: formData.name,
        },
      }) as any
    );

    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  if (!categoryToUpdate) {
    return null;
  }

  const title = `${t('common.Edit', 'Edit')} ${t('common.Category', 'Category')} - ${getSellerDisplayName(seller)}`;

  const actions = (
    <>
      <Button onClick={handleCancel} color='secondary'>
        {t('common.Cancel')}
      </Button>
      <Button type='submit' variant='contained' color='primary' form='category-form'>
        {t('common.Save')}
      </Button>
    </>
  );

  return (
    <CommonDialog
      open={open}
      onClose={handleCancel}
      title={title}
      maxWidth='sm'
      className='update-category-modal'
      modalType='category-edit'
    >
      <CategoryForm
        initialData={{ name: categoryToUpdate.name || '' }}
        categories={categories}
        seller={seller}
        excludeId={id}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </CommonDialog>
  );
};
