import React from 'react';
import { Box, Typography, Avatar, Chip, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ProductIcon from '@mui/icons-material/Inventory';
import { IProduct, ESeller } from '~/types/IProduct';
import { IGenericProduct } from '~/types/IGenericProduct';
import './productRow.scss';
import { addCacheBustingToBucketImage } from '~/utils/imageUtils';

export interface ProductRowProps {
  product: IProduct | IGenericProduct;
  seller?: ESeller | string;
  onEdit?: () => void;
  onDelete?: () => void;
  actions?: React.ReactNode; // custom right-side buttons
  showCombinedSize?: boolean; // new prop to show packaging + size combined
}

export const ProductRow: React.FC<ProductRowProps> = ({
  product,
  seller,
  onEdit,
  onDelete,
  actions,
  showCombinedSize = false,
}) => {
  // Support both IProduct and IGenericProduct
  const name = product.name;
  const brand = (product as IProduct).brand || '';
  const size = (product as IProduct).size || (product as any).size;
  const sizeFormat = (product as IProduct).sizeFormat || (product as any).sizeFormat;
  const quantity = (product as any).quantity;
  const price = (product as IProduct).price;
  const packaging = (product as IProduct).packaging;
  const thumbnail = (product as IProduct).thumbnail || (product as any).thumbnail;
  const description = (product as IGenericProduct).description;

  // Create combined size display for matching products
  const getCombinedSizeDisplay = () => {
    if (!size || !sizeFormat) return null;

    const sizeStr = size.toString();
    const formatStr = sizeFormat.toUpperCase();

    if (packaging) {
      return `${packaging}, ${sizeStr}${formatStr}`;
    } else {
      return `${sizeStr}${formatStr}`;
    }
  };

  return (
    <Box className='product-row'>
      {thumbnail ? (
        <Avatar
          src={addCacheBustingToBucketImage(thumbnail)}
          alt={name}
          className='product-thumbnail'
          variant='rounded'
        />
      ) : (
        <ProductIcon className='product-icon' />
      )}
      <Box className='product-info'>
        <Typography variant='body2' className='product-name'>
          {name}
        </Typography>
        <Box className='product-details'>
          {price && (
            <Chip label={`€${price.toFixed(2)}`} size='small' color='primary' variant='outlined' />
          )}
          {showCombinedSize ? (
            // Show combined packaging + size for matching products
            getCombinedSizeDisplay() && (
              <Chip label={getCombinedSizeDisplay()} size='small' variant='outlined' />
            )
          ) : (
            // Show separate chips for regular product display
            <>
              {packaging && <Chip label={packaging} size='small' variant='outlined' />}
              {size && sizeFormat && (
                <Chip
                  label={`${size}${sizeFormat.toUpperCase()}`}
                  size='small'
                  variant='outlined'
                />
              )}
            </>
          )}
          {quantity && quantity > 1 && (
            <Chip label={`Qty: ${quantity}`} size='small' variant='outlined' />
          )}
          {brand && <Chip label={brand} size='small' variant='outlined' />}
        </Box>
      </Box>
      <Box className='product-actions'>
        {actions ? (
          actions
        ) : (
          <>
            {onEdit && (
              <IconButton
                size='small'
                onClick={onEdit}
                sx={{ minWidth: 'auto', p: 0.5, color: 'primary.main' }}
              >
                <EditIcon fontSize='small' />
              </IconButton>
            )}
            {onDelete && (
              <IconButton
                size='small'
                onClick={onDelete}
                sx={{ minWidth: 'auto', p: 0.5, color: 'error.main' }}
              >
                <DeleteIcon fontSize='small' />
              </IconButton>
            )}
          </>
        )}
      </Box>
    </Box>
  );
};
