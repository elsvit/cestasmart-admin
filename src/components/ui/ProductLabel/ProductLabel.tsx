import React from 'react';
import { Box, Typography, Chip, Avatar, Button, IconButton, Checkbox } from '@mui/material';
import ProductIcon from '@mui/icons-material/Inventory';
import EditIcon from '@mui/icons-material/Edit';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import { ESeller } from '~/types/IProduct';
import { useProduct } from '~/hooks/useProduct';
import './productLabel.scss';

interface ProductLabelProps {
  productId: string;
  seller: ESeller;
  onEditClick?: (productId: string, seller: ESeller) => void;
  onExpandedEditClick?: (productId: string, seller: ESeller) => void;
  onCopyClick?: (productId: string, seller: ESeller, categoryIdsString?: string) => void;
  onRemoveClick?: (productId: string, seller: ESeller) => void;
  // Multiple selection props
  isSelected?: boolean;
  onSelect?: (productId: string, seller: ESeller) => void;
}

const ProductLabel: React.FC<ProductLabelProps> = ({
  productId,
  seller,
  onEditClick,
  onExpandedEditClick,
  onCopyClick,
  onRemoveClick,
  isSelected,
  onSelect,
}) => {
  const product = useProduct(productId, seller);

  if (!product) {
    return null;
  }

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEditClick) {
      onEditClick(productId, seller);
    }
  };

  const handleExpandedEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onExpandedEditClick) {
      onExpandedEditClick(productId, seller);
    }
  };

  const handleCopyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCopyClick) {
      onCopyClick(productId, seller);
    }
  };

  const handleRemoveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRemoveClick) {
      onRemoveClick(productId, seller);
    }
  };

  const handleSelectClick = (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
    if (onSelect) {
      onSelect(productId, seller);
    }
  };

  const renderButtons = () => {
    return (
      <Box sx={{ display: 'flex', gap: 0.5, ml: 'auto' }}>
        {/* Selection checkbox */}
        {onSelect !== undefined && (
          <Checkbox
            checked={isSelected || false}
            onChange={handleSelectClick}
            icon={<CheckBoxOutlineBlankIcon fontSize='small' />}
            checkedIcon={<CheckBoxIcon fontSize='small' />}
            sx={{ p: 0.5 }}
          />
        )}

        {onCopyClick && (
          <IconButton
            size='small'
            onClick={handleCopyClick}
            sx={{ minWidth: 'auto', p: 0.5, color: 'primary.main' }}
          >
            <ContentCopyIcon fontSize='small' />
          </IconButton>
        )}
        {onRemoveClick && (
          <IconButton
            size='small'
            onClick={handleRemoveClick}
            sx={{ minWidth: 'auto', p: 0.5, color: 'error.main' }}
          >
            <DeleteIcon fontSize='small' />
          </IconButton>
        )}
        {/* Mercadona edit button - only show for Mercadona products */}
        {onExpandedEditClick && (
          <IconButton
            size='small'
            onClick={handleExpandedEditClick}
            sx={{
              minWidth: 'auto',
              p: 0.5,
              color: 'success.main',
              '&:hover': {
                backgroundColor: 'success.light',
                color: 'success.contrastText',
              },
            }}
          >
            <EditIcon fontSize='small' />
          </IconButton>
        )}
        {onEditClick && (
          <IconButton
            size='small'
            onClick={handleEditClick}
            sx={{ minWidth: 'auto', p: 0.5, color: 'primary.main' }}
          >
            <EditIcon fontSize='small' />
          </IconButton>
        )}
      </Box>
    );
  };

  const getNutritionalLabel = (nutrient: string, sizeFormat?: string): string => {
    if (!sizeFormat) return nutrient;

    const format = sizeFormat.toLowerCase();

    if (format === 'l' || format === 'ml') {
      return `${nutrient} (per 100ml)`;
    } else if (format === 'kg' || format === 'g') {
      return `${nutrient} (per 100g)`;
    } else {
      const capitalizedFormat =
        sizeFormat.charAt(0).toUpperCase() + sizeFormat.slice(1).toLowerCase();
      return `${nutrient} (${capitalizedFormat})`;
    }
  };

  const getNutritionalValue = (nutrient: string, value: number, sizeFormat?: string): string => {
    if (nutrient === 'Calories') {
      if (!sizeFormat) return `${nutrient}: ${value}`;

      const format = sizeFormat.toLowerCase();

      if (format === 'l' || format === 'ml') {
        return `${nutrient} (per 100ml): ${value}`;
      } else if (format === 'kg' || format === 'g') {
        return `${nutrient} (per 100g): ${value}`;
      } else {
        return `${nutrient}: ${value}`;
      }
    } else {
      return `${nutrient}: ${value}`;
    }
  };

  const thumbnail = product.thumbnail || product.image;

  return (
    <Box className='product-label'>
      {thumbnail ? (
        <Avatar
          src={thumbnail}
          alt={product.name}
          className='product-thumbnail'
          variant='rounded'
        />
      ) : (
        <ProductIcon className='product-icon' />
      )}
      <Box className='product-info'>
        <Typography variant='body2' className='product-name'>
          {product.name}
        </Typography>
        <Box className='product-details'>
          {product.price && (
            <Chip
              label={`€${product.price.toFixed(2)}`}
              size='small'
              color='primary'
              variant='outlined'
            />
          )}
          {product.packaging && <Chip label={product.packaging} size='small' variant='outlined' />}
          {product.size && product.sizeFormat && (
            <Chip
              label={`${product.size}${product.sizeFormat.toUpperCase()}`}
              size='small'
              variant='outlined'
            />
          )}
          {product.calories !== undefined && (
            <Chip
              label={getNutritionalValue(
                'Calories',
                product.calories || 0,
                product.sizeFormat || undefined
              )}
              size='small'
              variant='outlined'
            />
          )}
          {product.protein !== undefined && (
            <Chip
              label={getNutritionalValue(
                'Proteins',
                product.protein || 0,
                product.sizeFormat || undefined
              )}
              size='small'
              variant='outlined'
            />
          )}
          {product.fat !== undefined && (
            <Chip
              label={getNutritionalValue('Fat', product.fat || 0, product.sizeFormat || undefined)}
              size='small'
              variant='outlined'
            />
          )}
          {product.carbohydrates !== undefined && (
            <Chip
              label={getNutritionalValue(
                'Carbohydrates',
                product.carbohydrates || 0,
                product.sizeFormat || undefined
              )}
              size='small'
              variant='outlined'
            />
          )}
        </Box>
      </Box>
      {renderButtons()}
    </Box>
  );
};

export default ProductLabel;
