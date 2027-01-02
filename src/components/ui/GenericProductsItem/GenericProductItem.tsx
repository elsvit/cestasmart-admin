import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Box, Typography, IconButton, Chip, Avatar } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ProductIcon from '@mui/icons-material/Inventory';
import { GenericProductItemProps } from './types';
import './genericProductItem.scss';
import { ESeller } from '~/types/IProduct';
import { selectProductBySellerAndId } from '~/store/products/selectors';
import { getSellerDisplayName } from '~/utils/sellers';
import { addCacheBustingToBucketImage, displayImageSrc } from '~/utils/imageUtils';
import { useResolvedImageUrl } from '~/hooks/useResolvedImageUrl';
import { useGenericProductCheapestPrice } from '~/hooks/useGenericProductCheapestPrice';

const getPriceUnitLabel = (sizeFormat?: string): string => {
  const format = (sizeFormat || 'g').toLowerCase();
  if (format === 'ud') return '1 ud';
  if (format === 'ml') return '100 ml';
  return '100 g';
};

export const GenericProductItem: React.FC<GenericProductItemProps> = ({
  product,
  categoryId,
  onEdit,
  onDelete,
}) => {
  const cheapestPrice = useGenericProductCheapestPrice({
    genericProductId: product.id,
  });
  const matchingProduct0Id = product.matchingProducts?.[0]?.id;
  const matchingProduct0Seller = product.matchingProducts?.[0]?.seller;

  const matchingProduct0Product = useSelector(
    selectProductBySellerAndId(matchingProduct0Seller as ESeller, matchingProduct0Id || '')
  );

  const storedThumbnail = product.thumbnail || product.image || '';
  const matchingThumbnail =
    matchingProduct0Product?.thumbnail || matchingProduct0Product?.image || '';
  const resolvedStoredThumbnail = useResolvedImageUrl(storedThumbnail);
  const resolvedMatchingThumbnail = useResolvedImageUrl(matchingThumbnail);
  const [storedImageFailed, setStoredImageFailed] = useState(false);

  useEffect(() => {
    setStoredImageFailed(false);
  }, [storedThumbnail]);

  const storedSrc = addCacheBustingToBucketImage(
    displayImageSrc(resolvedStoredThumbnail, storedThumbnail)
  );
  const matchingSrc = addCacheBustingToBucketImage(
    displayImageSrc(resolvedMatchingThumbnail, matchingThumbnail)
  );
  const isMatchingImage = Boolean(matchingSrc) && (!storedSrc || storedImageFailed);
  const thumbnail = isMatchingImage ? matchingSrc : storedSrc;

  // Helper function to get unique sellers from matching products
  const getUniqueSellers = () => {
    if (!product.matchingProducts?.length) return [];

    const uniqueSellers = Array.from(new Set(product.matchingProducts.map(mp => mp.seller)));

    return uniqueSellers;
  };

  // Helper function to get seller chip color
  const getSellerChipColor = (
    seller: string
  ): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
    switch (seller) {
      case ESeller.MERCADONA:
        return 'primary';
      case ESeller.CARREFOUR:
        return 'secondary';
      case ESeller.ANOTHER_SELLER:
        return 'info';
      default:
        return 'default';
    }
  };

  const uniqueSellers = getUniqueSellers();

  return (
    <Box className='generic-product-item'>
      {/* Product Thumbnail */}
      {thumbnail ? (
        <Box sx={{ position: 'relative' }}>
          <Avatar
            src={thumbnail}
            alt={product.name}
            className='generic-product-thumbnail'
            variant='rounded'
            slotProps={{
              img: {
                onError: () => {
                  if (!isMatchingImage) {
                    setStoredImageFailed(true);
                  }
                },
              },
            }}
          />
          {isMatchingImage && (
            <Typography
              sx={{
                position: 'absolute',
                top: -4,
                right: -4,
                color: 'red',
                fontSize: '16px',
                fontWeight: 'bold',
                zIndex: 1,
              }}
            >
              *
            </Typography>
          )}
        </Box>
      ) : (
        <ProductIcon className='generic-product-icon' />
      )}

      <Box className='generic-product-info'>
        <Box className='generic-product-header'>
          <Typography variant='body1' className='generic-product-name'>
            {product?.name}
          </Typography>
          <Typography variant='caption' className='generic-product-name'>
            (En: {product?.nameEn})
          </Typography>
          <Chip
            label={
              cheapestPrice != null
                ? `min price: ${cheapestPrice.toFixed(2)} / ${getPriceUnitLabel(product.sizeFormat)}`
                : 'min price: -'
            }
            size='small'
            className='generic-product-min-price'
            color='success'
            variant='outlined'
          />
          <Chip
            label={`matching products: ${product?.matchingProducts?.length || 0}`}
            size='small'
            className='generic-product-match-count'
            color='primary'
            variant='outlined'
          />
          {/* Seller Chips */}
          {uniqueSellers?.map(seller => (
            <Chip
              key={seller}
              label={getSellerDisplayName(seller)}
              size='small'
              color={getSellerChipColor(seller)}
              variant='outlined'
              className='generic-product-match-count'
            />
          ))}
        </Box>

        {product?.description && (
          <Typography variant='body2' color='textSecondary' className='generic-product-description'>
            {product.description}
          </Typography>
        )}
      </Box>
      <Box className='generic-product-actions'>
        <IconButton size='small' onClick={() => onEdit(categoryId, product.id)} color='primary'>
          <EditIcon />
        </IconButton>
        <IconButton size='small' onClick={() => onDelete(categoryId, product.id)} color='error'>
          <DeleteIcon />
        </IconButton>
      </Box>
    </Box>
  );
};
