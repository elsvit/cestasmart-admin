import React from 'react';
import { GenericProductFormModal } from '~/components/modals';

interface GenericProductEditModalProps {
  open: boolean;
  onClose: () => void;
  productId: string;
}

export const GenericProductEditModal: React.FC<GenericProductEditModalProps> = ({
  open,
  onClose,
  productId,
}) => {
  return (
    <GenericProductFormModal open={open} onClose={onClose} mode='edit' productId={productId} />
  );
};
