import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { v4 as uuidv4 } from 'uuid';

import { addCategoryAction } from '~/store/products';
import { AppDispatch, IReduxStore } from '~/store/store';
import { CategoryForm, CategoryFormData } from '../CategoryForm/index';
import { CategoryAddModalProps } from './types';
import { CommonDialog } from '../CommonDialog';
import './addCategoryModal.scss';
import { getSellerDisplayName } from '~/utils/sellers';

export const CategoryAddModal: React.FC<CategoryAddModalProps> = ({
  open,
  onClose,
  parentCategoryId,
  seller,
}: CategoryAddModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  const productsState = useSelector((state: IReduxStore) => state.products);
  const categories = useMemo(() => productsState[seller]?.category || [], [productsState, seller]);

  const handleSubmit = (formData: CategoryFormData) => {
    const finalCategoryId = `category/${uuidv4()}`;

    dispatch(
      addCategoryAction({
        seller,
        parentCategoryId,
        name: formData.name,
        id: finalCategoryId,
      }) as any
    );

    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  const title = `${t('common.Add', 'Add')} ${t('common.Category', 'Category')} - ${getSellerDisplayName(seller)}`;

  return (
    <CommonDialog
      open={open}
      onClose={handleCancel}
      title={title}
      maxWidth='sm'
      className='add-category-modal'
      modalType='category-add'
    >
      <CategoryForm
        categories={categories}
        seller={seller}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </CommonDialog>
  );
};
