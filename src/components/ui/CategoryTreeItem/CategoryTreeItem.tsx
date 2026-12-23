import React from 'react';
import { TreeItem } from '@mui/x-tree-view';
import { Box, Typography, Chip, Button, IconButton, Switch, FormControlLabel } from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import RefreshIcon from '@mui/icons-material/Refresh';
import CreateNewFolderIcon from '@mui/icons-material/CreateNewFolder';
import AddIcon from '@mui/icons-material/Add';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import {
  ICategoryAdd,
  IProductCategory,
  ESeller,
  ICategoryEdit,
  ICategoryProductAdd,
  ICategoryProductCopy,
  ICategoryRefresh,
} from '~/types/IProduct';
import './categoryTreeItem.scss';
import { useTranslation } from 'react-i18next';
import { setCategoryIsNotFoodAction } from '~/store/products/actions';
import { useDispatch } from 'react-redux';

interface CategoryTreeItemProps {
  seller: ESeller;
  categoryId?: string; // 1st level category
  category: IProductCategory;
  onCategoryRefresh?: (props: ICategoryRefresh) => void;
  onCategoryAdd?: (props: ICategoryAdd) => void;
  onCategoryEdit?: (props: ICategoryEdit) => void;
  onCategoryProductAdd?: (props: ICategoryProductAdd) => void;
  onCategoryProductCopy?: (props: ICategoryProductCopy) => void;
  onCategoryUpdate?: (props: {
    seller: ESeller;
    categoryId: string;
    updates: Partial<IProductCategory>;
  }) => void;
  children: React.ReactNode;
  index: number;
}

const CategoryTreeItem: React.FC<CategoryTreeItemProps> = ({
  category,
  seller,
  categoryId,
  onCategoryRefresh,
  onCategoryAdd,
  onCategoryEdit,
  onCategoryProductAdd,
  onCategoryProductCopy,
  onCategoryUpdate,
  children,
  index,
}) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const level = categoryId ? 2 : 1;
  const fontSize = Math.max(24 - level * 3, 12);
  // Increase padding difference between levels for better visual hierarchy
  const paddingLeft = level === 1 ? 16 : 48; // 16px for parent, 48px for child

  const handleRefreshClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCategoryRefresh && category.id) {
      onCategoryRefresh({ categoryId: Number(category.id) });
    }
  };

  const handleCategoryAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCategoryAdd && seller && category.id) {
      onCategoryAdd({
        seller,
        categoryId: category.id.toString(), // Pass the current category's ID as parent
      });
    }
  };

  const handleProductAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCategoryProductAdd && seller && category.id) {
      onCategoryProductAdd({
        seller,
        categoryId: categoryId || category.id.toString(),
        subcategoryId: categoryId ? category.id.toString() : undefined,
      });
    }
  };

  const handleCategoryEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCategoryEdit && seller && category.id) {
      onCategoryEdit({
        seller,
        categoryId: categoryId || category.id.toString(),
        subcategoryId: categoryId ? category.id.toString() : undefined,
      });
    }
  };

  const handleProductCopyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const categoryIdValue = categoryId || category.id.toString();
    if (onCategoryProductCopy && seller && categoryIdValue) {
      onCategoryProductCopy({
        seller,
        categoryId: categoryIdValue,
        subcategoryId: categoryId ? category.id.toString() : undefined,
      });
    }
  };

  const handleIsNotFoodChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const categoryIdValue = category.id.toString(); // Always use the current category's ID
    if (categoryIdValue) {
      dispatch(
        setCategoryIsNotFoodAction({
          seller,
          categoryId: categoryIdValue,
          isNotFood: e.target.checked,
        })
      );
    }
  };

  // Add this new handler to stop click propagation
  const handleSwitchContainerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const hasCategoryButtons = seller === ESeller.ANOTHER_SELLER && category.id;
  const hasCategoryEditButton = hasCategoryButtons && onCategoryEdit;
  // Show Add Category button for level 1 categories (main categories)
  const hasCategoryAddButton = hasCategoryButtons && onCategoryAdd && level === 1;

  // Show product buttons for level 2 categories (subcategories)
  const hasProductButtons = seller === ESeller.ANOTHER_SELLER && category.id && level === 2;
  const hasProductCopyButton = hasProductButtons && onCategoryProductCopy;
  const hasProductAddButton = hasProductButtons && onCategoryProductAdd;

  return (
    <TreeItem
      key={`${category.id?.toString()}/${index}`}
      itemId={`${category.id?.toString()}/${index}`}
      label={
        <Box
          className='category-label'
          style={{
            fontSize: `${fontSize}px`,
            paddingLeft: `${paddingLeft}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <Box style={{ display: 'flex', alignItems: 'center' }}>
            <ShoppingCartIcon className='category-icon' />
            <Typography variant='body1' style={{ fontSize: `${fontSize}px` }}>
              {category.name || 'Unnamed Category'}
              {category.productIds && category.productIds.length > 0 && (
                <Chip
                  label={`${category.productIds.length} products`}
                  size='small'
                  className='product-count-chip'
                />
              )}
            </Typography>
          </Box>

          <Box style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FormControlLabel
              control={
                <Switch
                  checked={category.isNotFood || false}
                  onChange={handleIsNotFoodChange}
                  size='small'
                />
              }
              label='Not Food'
              onClick={handleSwitchContainerClick}
              sx={{
                mr: 1,
                '& .MuiFormControlLabel-label': {
                  fontSize: '0.75rem',
                },
              }}
            />

            {seller === ESeller.MERCADONA && level === 2 && category.id && onCategoryRefresh && (
              <Button
                size='small'
                variant='outlined'
                startIcon={<RefreshIcon />}
                onClick={handleRefreshClick}
                sx={{ minWidth: 'auto', p: 0.5 }}
              >
                Refresh
              </Button>
            )}
            {hasCategoryEditButton && seller === ESeller.ANOTHER_SELLER && (
              <IconButton size='small' onClick={handleCategoryEditClick} color='primary'>
                <DriveFileRenameOutlineIcon />
              </IconButton>
            )}
            {hasProductCopyButton && (
              <IconButton
                size='small'
                onClick={handleProductCopyClick}
                sx={{
                  minWidth: 'auto',
                  p: 0.5,
                  '& .MuiSvgIcon-root': {
                    color: '#1976d2', // Blue color matching the theme
                  },
                }}
              >
                <ContentCopyIcon />
              </IconButton>
            )}
            {hasCategoryAddButton && (
              <IconButton size='small' onClick={handleCategoryAddClick} color='primary'>
                <CreateNewFolderIcon />
              </IconButton>
            )}
            {hasProductAddButton && (
              <IconButton size='small' onClick={handleProductAddClick} color='primary'>
                <AddIcon />
              </IconButton>
            )}
          </Box>
        </Box>
      }
    >
      {children}
    </TreeItem>
  );
};

export default CategoryTreeItem;
