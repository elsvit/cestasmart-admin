import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import { CommonDialog } from '../CommonDialog';
import { GenericProductForm } from '~/components/modals';
import { AppDispatch, IReduxStore } from '~/store/store';
import { addGenericProductAction, updateGenericProductAction } from '~/store/genericProducts';
import { selectGenericProductById } from '~/store/genericProducts/selectors';
import { ProductFormData } from './types';
import { toGenericProductPayload } from './toGenericProductPayload';

type Mode = 'add' | 'edit';

interface GenericProductFormModalProps {
  open: boolean;
  onClose: () => void;
  mode: Mode;
  categoryId?: string; // required for add
  productId?: string; // required for edit
}

// ProductFormData is imported from './types' to ensure exact type compatibility with GenericProductForm

export const GenericProductFormModal: React.FC<GenericProductFormModalProps> = ({
  open,
  onClose,
  mode,
  categoryId,
  productId,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  // Always call useSelector unconditionally to satisfy react-hooks/rules-of-hooks
  const productSelector = React.useMemo(() => {
    if (mode === 'edit' && productId) {
      return selectGenericProductById(productId);
    }
    // fallback selector returning undefined when not in edit mode
    return (_state: IReduxStore) => undefined as unknown;
  }, [mode, productId]);

  const product = useSelector(productSelector as (state: IReduxStore) => any);

  const handleSubmit = (formData: ProductFormData) => {
    const genericProductData = toGenericProductPayload(formData);

    if (mode === 'add') {
      if (!categoryId) {
        // No category provided; just close.
        onClose();
        return;
      }
      dispatch(
        addGenericProductAction({
          categoryId,
          product: {
            id: formData.id,
            ...genericProductData,
          },
        })
      );
    } else if (mode === 'edit' && productId) {
      dispatch(
        updateGenericProductAction({
          productId,
          updates: genericProductData,
        })
      );
    }

    onClose();
  };

  const handleCancel = () => onClose();

  const title =
    mode === 'add'
      ? `${t('common.Add', 'Add')} ${t('common.Product', 'Product')} - General`
      : `${t('GenericProducts.EditProduct', 'Edit General Product')} (${productId})`;

  const actions = [
    { label: t('common.Cancel', 'Cancel'), onClick: handleCancel },
    {
      label: mode === 'add' ? t('common.Add', 'Add') : t('common.Save', 'Save'),
      type: 'submit' as const,
      form: 'generic-product-form',
    },
  ];

  return (
    <CommonDialog
      open={open}
      onClose={handleCancel}
      title={title}
      maxWidth='lg'
      actions={actions}
      fixedClose
    >
      <GenericProductForm
        product={product}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        submitButtonText={mode === 'add' ? t('common.Add', 'Add') : t('common.Save', 'Save')}
        cancelButtonText={t('common.Cancel', 'Cancel')}
        hideButtons={true}
      />
    </CommonDialog>
  );
};
