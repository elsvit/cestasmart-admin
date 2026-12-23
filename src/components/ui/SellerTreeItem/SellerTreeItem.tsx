import React from 'react';
import { TreeItem } from '@mui/x-tree-view';
import { Box, Typography, Chip, IconButton, Button } from '@mui/material';
import CreateNewFolderIcon from '@mui/icons-material/CreateNewFolder';
import DownloadIcon from '@mui/icons-material/Download';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { IProductCategory, ESeller, ICategoryAdd } from '~/types/IProduct';
import './sellerTreeItem.scss';
import UpdateIcon from '@mui/icons-material/Update';

interface SellerTreeItemProps {
  seller: ESeller;
  categories: IProductCategory[];
  productsCount: number;
  children: React.ReactNode;
  Icon: React.ComponentType<any>; // Capitalized
  name: string;
  onCategoryAddClick?: (props: ICategoryAdd) => void;
  getProducts?: () => void;
  labelGetProducts?: string;
  uploadToServer?: () => void;
  labelUploadToServer?: string;
  updatePrices?: () => void;
  labelUpdatePrices?: string;
  searchTerm: string;
  searchFilter: 'all' | 'name' | 'brand' | 'packaging';
  selectedSellerFilter: ESeller | 'all';
}

const SellerTreeItem: React.FC<SellerTreeItemProps> = ({
  seller,
  categories,
  productsCount,
  children,
  Icon,
  name,
  onCategoryAddClick,
  getProducts,
  labelGetProducts,
  uploadToServer,
  labelUploadToServer,
  updatePrices,
  labelUpdatePrices,
}) => {
  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCategoryAddClick?.({ seller });
  };

  const handleGetProductsClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    getProducts?.();
  };

  const handleUploadToServerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    uploadToServer?.();
  };

  const handleUpdatePricesClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    updatePrices?.();
  };

  return (
    <TreeItem
      key={seller}
      itemId={seller}
      label={
        <Box className='seller-label'>
          <Icon />
          <Typography variant='h6' className='seller-name'>
            {name}
          </Typography>
          <Chip label={`${productsCount} products`} size='small' color='primary' />
          <Box className='seller-actions'>
            {uploadToServer && (
              <Button
                size='small'
                variant='outlined'
                onClick={handleUploadToServerClick}
                startIcon={<CloudUploadIcon />}
                sx={{ minWidth: 'auto', p: 0.5 }}
              >
                {labelUploadToServer || 'Upload to Server'}
              </Button>
            )}
            {getProducts && (
              <Button
                size='small'
                variant='outlined'
                onClick={handleGetProductsClick}
                startIcon={<DownloadIcon />}
                sx={{ minWidth: 'auto', p: 0.5 }}
              >
                {labelGetProducts || 'Get Products'}
              </Button>
            )}
            {updatePrices && (
              <Button
                size='small'
                variant='outlined'
                onClick={handleUpdatePricesClick}
                startIcon={<UpdateIcon />}
              >
                {labelUpdatePrices || 'Update Prices'}
              </Button>
            )}
            {onCategoryAddClick && (
              <IconButton size='small' onClick={handleAddClick} sx={{ minWidth: 'auto', p: 0.5 }}>
                <CreateNewFolderIcon />
              </IconButton>
            )}
          </Box>
        </Box>
      }
    >
      {categories && categories.length > 0 ? (
        children
      ) : (
        <TreeItem
          itemId={`${seller}-empty`}
          label={
            <Typography variant='body2' color='textSecondary'>
              No categories available
            </Typography>
          }
        />
      )}
    </TreeItem>
  );
};

export default SellerTreeItem;
