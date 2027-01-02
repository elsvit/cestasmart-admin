import React from 'react';
import { Box, Typography, Button, IconButton, Chip, Tooltip } from '@mui/material';
import { TreeItem, SimpleTreeView } from '@mui/x-tree-view';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import ProductIcon from '@mui/icons-material/Inventory';
import { useTranslation } from 'react-i18next';
import { IGenericProduct } from '~/types/IGenericProduct';
import { GenericProductItem } from '~/components/ui/GenericProductsItem';
import './genericProductsSection.scss';

interface GenericProductsSectionProps {
  filteredGenericCategories: any[];
  genericProductsList: IGenericProduct[];
  onAddGenericCategory: () => void;
  onAddGenericProduct: (categoryId: string) => void;
  onEditGenericCategory: (categoryId: string) => void;
  onDeleteGenericCategory: (categoryId: string) => void;
  onEditGenericProduct: (categoryId: string, productId: string) => void;
  onDeleteGenericProduct: (categoryId: string, productId: string) => void;
  onUploadToServer: () => void;
  onGenerateFromJson: () => void;
  onSaveGenericProductsJson: () => void;
  isUploading: boolean;
  isSavingGenericProductsJson: boolean;
  searchTerm: string;
  // removeCategoryError?: any;
}

// Generic Products Tree Item Component (similar to SellerTreeItem)
const GenericProductsTreeItem: React.FC<{
  categories: any[];
  productsList: IGenericProduct[];
  onAddGenericCategory: () => void;
  onAddGenericProduct: (categoryId: string) => void;
  onEditGenericCategory: (categoryId: string) => void;
  onDeleteGenericCategory: (categoryId: string) => void;
  onEditGenericProduct: (categoryId: string, productId: string) => void;
  onDeleteGenericProduct: (categoryId: string, productId: string) => void;
  onUploadToServer: () => void;
  onGenerateFromJson: () => void;
  onSaveGenericProductsJson: () => void;
  isUploading: boolean;
  isSavingGenericProductsJson: boolean;
  searchTerm: string;
}> = ({
  categories,
  productsList,
  onAddGenericCategory,
  onAddGenericProduct,
  onEditGenericCategory,
  onDeleteGenericCategory,
  onEditGenericProduct,
  onDeleteGenericProduct,
  onUploadToServer,
  onGenerateFromJson,
  onSaveGenericProductsJson,
  isUploading,
  isSavingGenericProductsJson,
  searchTerm,
}) => {
  const { t } = useTranslation();

  // Filter products within each category based on search term
  const getFilteredProductsForCategory = (category: any) => {
    let productIds = category.genericProductIds || [];

    // Apply search filter if search term exists
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      productIds = productIds.filter((productId: string) => {
        const product = productsList.find(p => p.id === productId);
        if (!product) return false;

        // Filter only by product name
        return product.name.toLowerCase().includes(searchLower);
      });
    }

    // Sort a copy so Redux genericProductIds are not mutated in place.
    return [...productIds].sort((a: string, b: string) => {
      const productA = productsList.find(p => p.id === a);
      const productB = productsList.find(p => p.id === b);

      if (!productA || !productB) return 0;

      return productA.name.toLowerCase().localeCompare(productB.name.toLowerCase());
    });
  };

  const handleAddCategoryClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddGenericCategory();
  };

  const handleUploadToServerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUploadToServer();
  };

  const handleGenerateFromJsonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onGenerateFromJson();
  };

  const handleSaveGenericProductsJsonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSaveGenericProductsJson();
  };

  const handleAddProductClick = (e: React.MouseEvent, categoryId: string) => {
    e.stopPropagation();
    onAddGenericProduct(categoryId);
  };

  const handleEditCategoryClick = (e: React.MouseEvent, categoryId: string) => {
    e.stopPropagation();
    onEditGenericCategory(categoryId);
  };

  const handleDeleteCategoryClick = (e: React.MouseEvent, categoryId: string) => {
    e.stopPropagation();
    onDeleteGenericCategory(categoryId);
  };

  // Calculate total products count
  const totalProductsCount = categories.reduce((total, category) => {
    const filteredProducts = getFilteredProductsForCategory(category);
    return total + filteredProducts.length;
  }, 0);

  return (
    <TreeItem
      itemId='generic-products-root'
      label={
        <Box className='generic-products-label'>
          <ProductIcon />
          <Typography variant='h6' className='generic-products-name'>
            {'Generic Products'}
          </Typography>
          <Chip label={`${totalProductsCount} products`} size='small' color='primary' />
          <Box className='generic-products-actions'>
            <Tooltip title='SAVE GENERIC PRODUCTS JSON'>
              <span>
                <IconButton
                  size='small'
                  onClick={handleSaveGenericProductsJsonClick}
                  aria-label='SAVE GENERIC PRODUCTS JSON'
                  disabled={isSavingGenericProductsJson}
                  sx={{ minWidth: 'auto', p: 0.5 }}
                >
                  <FileDownloadIcon />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title='GENERATE PRODUCTS FROM JSON'>
              <IconButton
                size='small'
                onClick={handleGenerateFromJsonClick}
                aria-label='GENERATE PRODUCTS FROM JSON'
                sx={{ minWidth: 'auto', p: 0.5 }}
              >
                <PlaylistAddIcon />
              </IconButton>
            </Tooltip>
            <Button
              size='small'
              variant='outlined'
              onClick={handleUploadToServerClick}
              startIcon={<CloudUploadIcon />}
              disabled={isUploading}
              sx={{ minWidth: 'auto', p: 0.5 }}
            >
              {isUploading
                ? t('GenericProducts.Uploading', 'Uploading...')
                : t('GenericProducts.UploadToServer', 'Upload to Server')}
            </Button>
            <IconButton
              size='small'
              onClick={handleAddCategoryClick}
              sx={{ minWidth: 'auto', p: 0.5 }}
            >
              <AddIcon />
            </IconButton>
          </Box>
        </Box>
      }
    >
      {categories.length === 0 ? (
        <TreeItem
          itemId='generic-products-empty'
          label={
            <Typography variant='body2' color='textSecondary'>
              {searchTerm
                ? t(
                    'GenericProducts.NoSearchResults',
                    'No general products found matching your search.'
                  )
                : t(
                    'GenericProducts.NoCategories',
                    'No generic categories yet. Add your first category to get started.'
                  )}
            </Typography>
          }
        />
      ) : (
        categories.map(category => {
          const filteredProducts = getFilteredProductsForCategory(category);

          return (
            <TreeItem
              key={category.id}
              itemId={`generic-category-${category.id}`}
              label={
                <Box className='generic-category-label'>
                  <Box className='generic-category-name-wrapper'>
                    <Typography variant='h6' className='generic-category-name'>
                      {category.name}
                    </Typography>
                    {category.nameEn && (
                      <Typography variant='body2' className='generic-category-name-en'>
                        {category.nameEn}
                      </Typography>
                    )}
                    <Typography
                      variant='body2'
                      color='textSecondary'
                      className='generic-category-count'
                    >
                      {t('GenericProducts.Products', 'Products')} ({filteredProducts.length})
                    </Typography>
                  </Box>
                  <Box className='generic-category-actions'>
                    <Button
                      size='small'
                      startIcon={<AddIcon />}
                      onClick={e => handleAddProductClick(e, category.id)}
                      variant='outlined'
                      color='primary'
                      sx={{ minWidth: 'auto', p: 0.5 }}
                    >
                      {t('GenericProducts.AddProduct', 'Add Product')}
                    </Button>
                    <IconButton
                      size='small'
                      onClick={e => handleEditCategoryClick(e, category.id)}
                      color='primary'
                      sx={{ minWidth: 'auto', p: 0.5 }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size='small'
                      onClick={e => handleDeleteCategoryClick(e, category.id)}
                      color='error'
                      sx={{ minWidth: 'auto', p: 0.5 }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
              }
            >
              {filteredProducts.map((productId: string) => {
                const product = productsList.find(p => p.id === productId);
                if (!product) return null;

                return (
                  <TreeItem
                    key={`generic-product-${productId}`}
                    itemId={`generic-product-${productId}`}
                    label={
                      <GenericProductItem
                        product={product}
                        categoryId={category.id}
                        onEdit={onEditGenericProduct}
                        onDelete={onDeleteGenericProduct}
                      />
                    }
                  />
                );
              })}
            </TreeItem>
          );
        })
      )}
      <TreeItem
        itemId='generic-products-note'
        label={
          <Typography variant='caption' sx={{ fontStyle: 'italic', color: 'error.main' }}>
            *
            <Box component='span' sx={{ color: 'black' }}>
              {' '}
              - Image from matching product
            </Box>
          </Typography>
        }
      />
    </TreeItem>
  );
};

export const GenericProductsSection: React.FC<GenericProductsSectionProps> = ({
  filteredGenericCategories,
  genericProductsList,
  onAddGenericCategory,
  onAddGenericProduct,
  onEditGenericCategory,
  onDeleteGenericCategory,
  onEditGenericProduct,
  onDeleteGenericProduct,
  onUploadToServer,
  onGenerateFromJson,
  onSaveGenericProductsJson,
  isUploading,
  isSavingGenericProductsJson,
  searchTerm,
  // removeCategoryError,
}) => {
  return (
    <Box className='generic-products-section'>
      <Box className='tree-container'>
        <SimpleTreeView
          slots={{
            expandIcon: ChevronRightIcon,
            collapseIcon: ExpandMoreIcon,
          }}
          // defaultExpandedItems={['generic-products-root']}
          className='generic-products-tree'
        >
          <GenericProductsTreeItem
            categories={filteredGenericCategories}
            productsList={genericProductsList}
            onAddGenericCategory={onAddGenericCategory}
            onAddGenericProduct={onAddGenericProduct}
            onEditGenericCategory={onEditGenericCategory}
            onDeleteGenericCategory={onDeleteGenericCategory}
            onEditGenericProduct={onEditGenericProduct}
            onDeleteGenericProduct={onDeleteGenericProduct}
            onUploadToServer={onUploadToServer}
            onGenerateFromJson={onGenerateFromJson}
            onSaveGenericProductsJson={onSaveGenericProductsJson}
            isUploading={isUploading}
            isSavingGenericProductsJson={isSavingGenericProductsJson}
            searchTerm={searchTerm}
          />
        </SimpleTreeView>
      </Box>
    </Box>
  );
};
