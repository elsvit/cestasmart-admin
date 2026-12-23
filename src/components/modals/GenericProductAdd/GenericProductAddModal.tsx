import React from 'react';
import { GenericProductFormModal } from '~/components/modals';

interface GenericProductAddModalProps {
  open: boolean;
  onClose: () => void;
  categoryId: string;
}

export const GenericProductAddModal: React.FC<GenericProductAddModalProps> = ({
  open,
  onClose,
  categoryId,
}) => {
  return (
    <GenericProductFormModal
      open={open}
      onClose={onClose}
      mode='add'
      categoryId={categoryId}
    />
  );
};
