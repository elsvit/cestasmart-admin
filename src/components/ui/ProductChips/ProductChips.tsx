import React from 'react';
import { Box, Chip } from '@mui/material';
import { ESeller } from '~/types/IProduct';
import { useProduct } from '~/hooks/useProduct';
import './productChips.scss';

interface ProductChipsProps {
  productId: string;
  seller: ESeller;
  showPrice?: boolean;
  showPackaging?: boolean;
  showSize?: boolean;
}

const ProductChips: React.FC<ProductChipsProps> = ({
  productId,
  seller,
  showPrice = true,
  showPackaging = true,
  showSize = true,
}) => {
  const product = useProduct(productId, seller);

  if (!product) {
    return null;
  }

  return (
    <Box className='product-chips'>
      {showPrice && product.price && (
        <Chip
          label={`€${product.price.toFixed(2)}`}
          size='small'
          color='primary'
          variant='outlined'
        />
      )}
      {showPackaging && product.packaging && (
        <Chip label={product.packaging} size='small' variant='outlined' />
      )}
      {showSize && product.size && product.sizeFormat && (
        <Chip label={`${product.size}${product.sizeFormat}`} size='small' variant='outlined' />
      )}
    </Box>
  );
};

export default ProductChips;
