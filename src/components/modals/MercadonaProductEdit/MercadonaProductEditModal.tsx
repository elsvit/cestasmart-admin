import React, { useEffect } from 'react';
import { Box } from '@mui/material';
import { ESeller } from '~/types/IProduct';
import ProductFormModal from '../ProductForm/ProductFormModal';
import { useDispatch } from 'react-redux';
import { getMercadonaProductAction, selectProductBySellerAndId } from '~/store/products';
import { AppDispatch } from '~/store/store';
import { useSelector } from 'react-redux';
import './mercadonaProductEditModal.scss';

interface MercadonaProductEditModalProps {
  open: boolean;
  onClose: () => void;
  seller: ESeller;
  productId: string;
  onSubmit: (formData: any, seller: ESeller, categoryId?: string) => void;
}

const MercadonaProductEditModal: React.FC<MercadonaProductEditModalProps> = ({
  open,
  onClose,
  productId,
  seller,
  onSubmit,
}) => {
  const product = useSelector(selectProductBySellerAndId(seller, productId));
  const images = product?.images;

  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    productId && dispatch(getMercadonaProductAction({ productId }) as any);
  }, [productId, dispatch]);

  // Render right block content
  const renderRightBlockContent = () => (
    <Box
      className='mercadona-product-edit-image-container'
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
      key={images?.[1] || images?.[0] || productId}
    >
      {images?.[1] || images?.[0] ? (
        <img
          src={images?.[1] || images?.[0]}
          alt='Product'
          className='mercadona-product-edit-image'
        />
      ) : (
        <Box
          className='mercadona-product-edit-no-image'
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          No image available
        </Box>
      )}
    </Box>
  );

  return (
    <ProductFormModal
      open={open}
      onClose={onClose}
      seller={seller}
      mode='edit'
      product={product}
      onSubmit={onSubmit}
      showArrowButton={true}
      isRightBlockVisible
      renderRightBlock={renderRightBlockContent()}
    />
  );
};

export default MercadonaProductEditModal;
