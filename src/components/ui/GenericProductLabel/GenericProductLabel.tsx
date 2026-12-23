import React from 'react';
import { Box, Typography, Chip, IconButton } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import { useSelector } from 'react-redux';
import { IProduct } from '~/types/IProduct';
import { ESeller } from '~/types/IProduct';
import { IReduxStore } from '~/store/store';
import { EProductsTypes } from '~/types/IProduct';
import { ESizeFormat, ESellerSizeFormat } from '~/types/ISizes';
import './genericProductLabel.scss';
import { useGenericProduct } from '~/hooks/useProduct';
import { getStandardSizeFormatName } from '~/utils/unitConversion';

interface GenericProductLabelProps {
  productId: string;
  isSelected: boolean;
  onSelect?: () => void;
  onCopy?: () => void;
}

const GenericProductLabel: React.FC<GenericProductLabelProps> = ({
  productId,
  isSelected,
  onSelect,
  onCopy,
}) => {
  // Get the product using the hook
  const productsState = useSelector((state: IReduxStore) => state.products);
  const product = useGenericProduct(productId);

  // Early return if product not found
  if (!product) {
    return (
      <Box className='generic-product-label'>
        <Typography variant='body2' color='error'>
          Product not found
        </Typography>
      </Box>
    );
  }

  const firstMatchingProduct = product.matchingProducts?.[0];
  const firstMatchingProductSeller = firstMatchingProduct?.seller;
  const firstMatchingProductId = firstMatchingProduct?.id;
  const firstMatchingProductProduct = productsState[firstMatchingProductSeller as ESeller]?.[
    EProductsTypes.PRODUCT
  ]?.find(p => p.id === firstMatchingProductId);

  // Get the sellers to display
  const getSellersToDisplay = () => {
    if (!product.matchingProducts?.length) {
      return [];
    }

    const uniqueSellers = Array.from(new Set(product.matchingProducts.map(mp => mp.seller)));

    return uniqueSellers;
  };

  const sellersToDisplay = getSellersToDisplay();
  const showMultipleSellers = sellersToDisplay.length > 1;

  return (
    <Box
      className={`generic-product-label ${isSelected ? 'selected' : ''}`}
      onClick={onSelect}
      sx={{
        cursor: onSelect ? 'pointer' : 'default',
        pl: 4, // Indent products under categories
      }}
    >
      {/* Selection indicator */}
      <Box className='generic-product-label__selection'>
        {isSelected ? (
          <CheckCircleIcon color='primary' />
        ) : (
          <RadioButtonUncheckedIcon color='action' />
        )}
      </Box>

      {/* Product info */}
      <Box className='generic-product-label__info'>
        <Typography variant='body2' className='generic-product-label__name'>
          {product.name}
        </Typography>

        {product.description && (
          <Typography variant='caption' color='text.secondary'>
            {product.description}
          </Typography>
        )}

        {/* Display nutrition information */}
        <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
          {firstMatchingProductProduct?.calories != null && (
            <Chip
              label={`${firstMatchingProductProduct.calories} kcal`}
              size='small'
              variant='outlined'
              color='secondary'
            />
          )}
          {firstMatchingProductProduct?.protein != null && (
            <Chip
              label={`P: ${firstMatchingProductProduct.protein}g`}
              size='small'
              variant='outlined'
              color='secondary'
            />
          )}
          {firstMatchingProductProduct?.fat != null && (
            <Chip
              label={`F: ${firstMatchingProductProduct.fat}g`}
              size='small'
              variant='outlined'
              color='secondary'
            />
          )}
          {firstMatchingProductProduct?.carbohydrates != null && (
            <Chip
              label={`C: ${firstMatchingProductProduct.carbohydrates}g`}
              size='small'
              variant='outlined'
              color='secondary'
            />
          )}
        </Box>

        {/* Display seller information */}
        <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
          {showMultipleSellers ? (
            <>
              <Chip
                label={`Sellers: ${sellersToDisplay.join(', ')}`}
                size='small'
                variant='outlined'
                color='primary'
              />
            </>
          ) : (
            <Chip
              label={`Seller: ${sellersToDisplay[0]}`}
              size='small'
              variant='outlined'
              color='primary'
            />
          )}
        </Box>
      </Box>

      {/* Copy button */}
      {onCopy && (
        <IconButton
          size='small'
          onClick={e => {
            e.stopPropagation();
            onCopy();
          }}
          className='generic-product-label__copy-button'
        >
          <ContentCopyIcon fontSize='small' />
        </IconButton>
      )}
    </Box>
  );
};

export default GenericProductLabel;
