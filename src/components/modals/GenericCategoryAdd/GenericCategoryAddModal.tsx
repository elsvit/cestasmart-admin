import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import { addGenericCategoryAction } from '~/store/genericProducts/actions';
import { selectGenericCategories } from '~/store/genericProducts/selectors';
import { AppDispatch } from '~/store/store';
import { useGenericCategoryId } from '~/hooks/useGenericCategoryId';
import { GenericCategoryForm, GenericCategoryFormData } from '../GenericCategoryForm';
import { CommonDialog } from '../CommonDialog/index';

interface GenericCategoryAddModalProps {
  open: boolean;
  onClose: () => void;
}

export const GenericCategoryAddModal: React.FC<GenericCategoryAddModalProps> = ({
  open,
  onClose,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  const generateCategoryId = useGenericCategoryId();

  const genericCategories = useSelector(selectGenericCategories);

  const handleSubmit = (formData: GenericCategoryFormData) => {
    dispatch(
      addGenericCategoryAction({
        name: formData.name,
        nameEn: formData.nameEn,
        id: generateCategoryId,
      })
    );

    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  const title = `${t('common.Add')} ${t('common.Category')} - General`;

  const actions = [
    { label: t('common.Cancel'), onClick: handleCancel },
    {
      label: t('common.Add'),
      type: 'submit' as const,
      form: 'generic-category-form',
    },
  ];

  return (
    <CommonDialog open={open} onClose={handleCancel} title={title} maxWidth='sm' actions={actions}>
      <GenericCategoryForm
        categories={genericCategories}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </CommonDialog>
  );
};
