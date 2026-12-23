import React, { useState } from 'react';
import { Box, Typography, Chip, Collapse } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { IProductCategory } from '~/types/IProduct';
import { IGenericProductCategory } from '~/types/IGenericProduct';
import './genericCategoryTreeItem.scss';

interface GenericCategoryTreeItemProps {
  category: IGenericProductCategory;
  level: number;
  hasProducts: boolean;
  hasSubcategories: boolean;
  children?: React.ReactNode;
}

const GenericCategoryTreeItem: React.FC<GenericCategoryTreeItemProps> = ({
  category,
  level,
  hasProducts,
  hasSubcategories,
  children,
}) => {
  // Change default expansion behavior - don't auto-expand initially
  const [expanded, setExpanded] = useState(false);

  const handleToggle = () => {
    if (hasProducts || hasSubcategories) {
      setExpanded(!expanded);
    }
  };
  const productCount = category.genericProductIds?.length || 0; // Use productIds instead of products
  const subcategoryCount = category.categories?.length || 0;

  return (
    <Box className='generic-category-tree-item'>
      <Box
        className={`generic-category-tree-item__header level-${level}`}
        onClick={handleToggle}
        sx={{
          cursor: hasProducts || hasSubcategories ? 'pointer' : 'default',
          pl: level * 2,
        }}
      >
        {/* Expand/Collapse icon */}
        {(hasProducts || hasSubcategories) && (
          <Box className='generic-category-tree-item__expand-icon'>
            {expanded ? <ExpandMoreIcon /> : <ChevronRightIcon />}
          </Box>
        )}

        {/* Category name */}
        <Typography
          variant='body1'
          className='generic-category-tree-item__name'
          sx={{ fontWeight: level === 0 ? 'bold' : 'normal' }}
        >
          {category.name}
        </Typography>
        <Typography
          variant='caption'
          className='generic-category-tree-item__name'
          sx={{ fontWeight: level === 0 ? 'bold' : 'normal' }}
        >
          {category.nameEn}
        </Typography>

        {/* Counts */}
        <Box className='generic-category-tree-item__counts'>
          {hasProducts && (
            <Chip
              label={`${productCount} ${productCount === 1 ? 'product' : 'products'}`}
              size='small'
              variant='outlined'
              color='primary'
            />
          )}
          {hasSubcategories && (
            <Chip
              label={`${subcategoryCount} ${subcategoryCount === 1 ? 'category' : 'categories'}`}
              size='small'
              variant='outlined'
              color='secondary'
            />
          )}
        </Box>
      </Box>

      {/* Expandable content */}
      <Collapse in={expanded}>
        <Box className='generic-category-tree-item__content'>{children}</Box>
      </Collapse>
    </Box>
  );
};

export default GenericCategoryTreeItem;
