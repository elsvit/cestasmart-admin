import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import { updateGenericCategoryAction } from '~/store/genericProducts';
import { AppDispatch } from '~/store/store';
import { GenericCategoryForm, GenericCategoryFormData } from '../GenericCategoryForm';
import { CommonDialog } from '../CommonDialog/index';
import { selectGenericCategories } from '~/store/genericProducts/selectors';

interface GenericCategoryEditModalProps {
  open: boolean;
  onClose: () => void;
  categoryId: string;
}

export const GenericCategoryEditModal: React.FC<GenericCategoryEditModalProps> = ({
  open,
  onClose,
  categoryId,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  const genericCategories = useSelector(selectGenericCategories);
  const category = genericCategories.find(cat => cat.id === categoryId);

  const handleSubmit = (formData: GenericCategoryFormData) => {
    if (!category) {
      return;
    }

    dispatch(
      updateGenericCategoryAction({
        categoryId,
        updates: {
          name: formData.name,
          nameEn: formData.nameEn,
        },
      })
    );

    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  if (!category) {
    return null;
  }

  const title = `${t('common.Edit', 'Edit')} ${t('common.Category', 'Category')} - General`;

  return (
    <CommonDialog
      open={open}
      onClose={handleCancel}
      title={title}
      maxWidth='sm'
      modalType='generic-category-edit'
    >
      <GenericCategoryForm
        initialData={{ name: category.name, nameEn: category.nameEn }}
        categories={genericCategories}
        excludeId={categoryId}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </CommonDialog>
  );
};

export default GenericCategoryEditModal;
