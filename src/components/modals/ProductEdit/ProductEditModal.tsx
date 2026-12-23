import React from 'react';
import ProductFormModal from '../ProductForm/ProductFormModal';
import { ProductEditModalProps } from './types';
import { useSelector } from 'react-redux';
import { selectProductBySellerAndId } from '~/store/products/selectors';

export const ProductEditModal: React.FC<ProductEditModalProps> = ({
  open,
  onClose,
  productId,
  seller,
  onSubmit,
}) => {
  const product = useSelector(selectProductBySellerAndId(seller, productId));

  return (
    <ProductFormModal
      open={open}
      onClose={onClose}
      seller={seller}
      mode='edit'
      product={product}
      onSubmit={onSubmit}
    />
  );
};
