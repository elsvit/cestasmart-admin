import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Typography,
  Box,
  TextField,
  InputAdornment,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  Button,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import StoreIcon from '@mui/icons-material/Store';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { ProductTreeView } from '~/components/ui';

import { ESeller, IProduct, IProductCopy } from '~/types/IProduct';
import { useTranslation } from 'react-i18next';
import { CommonDialog } from '../CommonDialog/index';
import './productSelectionModal.scss';
import { ProductSelectionModalProps } from './types';
import {
  selectMercadonaProducts,
  selectCarrefourProducts,
  selectCarrefourCategories,
  selectMercadonaCategories,
  selectAnotherSellerCategories,
  selectAnotherSellerProducts,
} from '~/store/products/selectors';

const ProductSelectionModal: React.FC<ProductSelectionModalProps> = ({
  open,
  onClose,
  onProductSelect,
  multiple = false, // Default to single selection for backward compatibility
  title,
  submitButtonText,
}) => {
  const { t } = useTranslation();

  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFilter, setSearchFilter] = useState<'all' | 'name' | 'brand' | 'packaging'>('all');
  const [selectedSellerFilter, setSelectedSellerFilter] = useState<ESeller | 'all'>('all');

  // Multiple selection state
  const [selectedProducts, setSelectedProducts] = useState<IProductCopy[]>([]);

  // Fix the selector usage (remove function calls)
  const mercadonaCategories = useSelector(selectMercadonaCategories) || [];
  const carrefourCategories = useSelector(selectCarrefourCategories) || [];
  const anotherSellerCategories = useSelector(selectAnotherSellerCategories) || [];

  const mercadonaProductsList = useSelector(selectMercadonaProducts) || [];
  const carrefourProductsList = useSelector(selectCarrefourProducts) || [];
  const anotherSellerProductsList = useSelector(selectAnotherSellerProducts) || [];

  // Filter products based on search criteria
  const getFilteredProducts = () => {
    let allProducts: IProduct[] = [];

    switch (selectedSellerFilter) {
      case 'all':
        allProducts = [
          ...anotherSellerProductsList,
          ...mercadonaProductsList,
          ...carrefourProductsList,
        ];
        break;
      case ESeller.MERCADONA:
        allProducts = [...mercadonaProductsList];
        break;
      case ESeller.CARREFOUR:
        allProducts = [...carrefourProductsList];
        break;
      case ESeller.ANOTHER_SELLER:
        allProducts = [...anotherSellerProductsList];
        break;
      default:
        allProducts = [];
        break;
    }

    if (!searchTerm.trim()) {
      return allProducts;
    }

    const searchLower = searchTerm.toLowerCase();

    return allProducts.filter(product => {
      switch (searchFilter) {
        case 'name':
          return product.name.toLowerCase().includes(searchLower);
        case 'brand':
          return product.brand?.toLowerCase().includes(searchLower) || false;
        case 'packaging':
          return product.packaging?.toLowerCase().includes(searchLower) || false;
        case 'all':
        default:
          return (
            product.name.toLowerCase().includes(searchLower) ||
            product.brand?.toLowerCase().includes(searchLower) ||
            product.packaging?.toLowerCase().includes(searchLower) ||
            product.sizeFormat?.toLowerCase().includes(searchLower) ||
            false
          );
      }
    });
  };
  const filteredProducts = getFilteredProducts();

  const filteredProductsCount = filteredProducts.length;
  const totalProducts =
    anotherSellerProductsList.length + mercadonaProductsList.length + carrefourProductsList.length;
  const isLoading = false; // You might want to add loading state management

  const sellersConfig = [
    {
      seller: ESeller.MERCADONA,
      name: t('Products.Mercadona'),
      Icon: ShoppingCartIcon, // Changed from icon: <ShoppingCartIcon /> to Icon: ShoppingCartIcon
      categories: mercadonaCategories,
      hasCopyProduct: true,
      hasAddProduct: false,
      hasRefresh: false,
      hasAddCategory: false,
      hasUpdateCategory: false,
      hasRemoveProduct: false,
      hasExpandedProductEdit: false,
    },
    {
      seller: ESeller.CARREFOUR,
      name: 'Carrefour',
      Icon: ShoppingCartIcon, // Changed from icon: <ShoppingCartIcon /> to Icon: ShoppingCartIcon
      categories: carrefourCategories,
      hasCopyProduct: true,
      hasAddProduct: false,
      hasRefresh: false,
      hasAddCategory: false,
      hasUpdateCategory: false,
      hasRemoveProduct: false,
      hasExpandedProductEdit: false,
    },
    {
      seller: ESeller.ANOTHER_SELLER,
      name: 'Another Seller',
      Icon: StoreIcon, // Changed from icon: <StoreIcon /> to Icon: StoreIcon
      categories: anotherSellerCategories,
      hasCopyProduct: true,
      hasAddProduct: false,
      hasRefresh: false,
      hasAddCategory: false,
      hasUpdateCategory: false,
      hasRemoveProduct: false,
      hasExpandedProductEdit: false,
    },
  ].filter(config => selectedSellerFilter === 'all' || config.seller === selectedSellerFilter);

  const handleRefreshCategory = (categoryId: number) => {
    // Implement category refresh logic if needed
    console.log('Refreshing category:', categoryId);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSearchFilterChange = (event: SelectChangeEvent) => {
    setSearchFilter(event.target.value as 'all' | 'name' | 'brand' | 'packaging');
  };

  const handleSellerFilterChange = (event: SelectChangeEvent) => {
    setSelectedSellerFilter(event.target.value as ESeller | 'all');
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchFilter('all');
  };

  const handleClose = () => {
    setSearchTerm('');
    setSearchFilter('all');
    setSelectedSellerFilter('all');
    setSelectedProducts([]);
    onClose();
  };

  const handleProductToggle = (product: IProductCopy) => {
    setSelectedProducts(prev => {
      const isSelected = prev.some(
        p => p.productId === product.productId && p.seller === product.seller
      );
      if (isSelected) {
        return prev.filter(
          p => !(p.productId === product.productId && p.seller === product.seller)
        );
      } else {
        return [...prev, product];
      }
    });
  };

  const handleSelectAll = () => {
    setSelectedProducts(
      filteredProducts.map(product => ({
        seller: (product.seller as ESeller) || ESeller.ANOTHER_SELLER,
        productId: product.id,
      }))
    );
  };

  const handleClearSelection = () => {
    setSelectedProducts([]);
  };

  const handleConfirmSelection = () => {
    onProductSelect(selectedProducts);
    handleClose();
  };

  const handleSingleProductSelect = (product: IProductCopy) => {
    onProductSelect(product);
    handleClose();
  };

  const dialogTitle =
    title ||
    (multiple
      ? t('Products.Select_products_to_copy_multiple', 'Select Products to Copy (Multiple)')
      : t('Products.Select_products_to_copy', 'Select Products to Copy'));

  const actions = multiple ? (
    <>
      <Button onClick={handleClose} color='secondary'>
        {t('common.Cancel', 'Cancel')}
      </Button>
      <Button
        variant='contained'
        color='primary'
        onClick={handleConfirmSelection}
        disabled={selectedProducts.length === 0}
        startIcon={<AddIcon />}
      >
        {t('Products.AddSelected', 'Add Selected')} ({selectedProducts.length})
      </Button>
    </>
  ) : undefined;

  return (
    <CommonDialog
      open={open}
      onClose={handleClose}
      title={dialogTitle}
      maxWidth='lg'
      renderActions={actions}
      className='product-selection-modal'
      modalType='product-selection'
    >
      {/* Search Section */}
      <Box
        sx={{
          mb: 3,
          p: 2,
          bgcolor: 'background.paper',
          borderRadius: 1,
          boxShadow: 1,
        }}
      >
        <Typography variant='subtitle1' sx={{ mb: 2 }}>
          {t('Products.SearchProducts', 'Search Products')}
        </Typography>

        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <TextField
            placeholder={t('Products.SearchPlaceholder', 'Search products...')}
            value={searchTerm}
            onChange={handleSearchChange}
            sx={{ flexGrow: 1, minWidth: 200 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <SearchIcon />
                </InputAdornment>
              ),
              endAdornment: searchTerm && (
                <InputAdornment position='end'>
                  <Button size='small' onClick={clearSearch} sx={{ minWidth: 'auto', p: 0.5 }}>
                    <ClearIcon fontSize='small' />
                  </Button>
                </InputAdornment>
              ),
            }}
          />

          <FormControl sx={{ minWidth: 120 }}>
            <InputLabel>{t('Products.SearchBy', 'Search by')}</InputLabel>
            <Select
              value={searchFilter}
              label={t('Products.SearchBy', 'Search by')}
              onChange={handleSearchFilterChange}
            >
              <MenuItem value='all'>{t('Products.AllFields', 'All fields')}</MenuItem>
              <MenuItem value='name'>{t('Products.Name', 'Name')}</MenuItem>
              <MenuItem value='brand'>{t('Products.Brand', 'Brand')}</MenuItem>
              <MenuItem value='packaging'>{t('Products.Packaging', 'Packaging')}</MenuItem>
            </Select>
          </FormControl>

          <FormControl sx={{ minWidth: 120 }}>
            <InputLabel>{t('Products.Seller', 'Seller')}</InputLabel>
            <Select
              value={selectedSellerFilter}
              label={t('Products.Seller', 'Seller')}
              onChange={handleSellerFilterChange}
            >
              <MenuItem value='all'>{t('Products.AllSellers', 'All sellers')}</MenuItem>
              <MenuItem value={ESeller.MERCADONA}>{t('Products.Mercadona')}</MenuItem>
              <MenuItem value={ESeller.CARREFOUR}>Carrefour</MenuItem>
              <MenuItem value={ESeller.ANOTHER_SELLER}>Another seller</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Search Results Summary */}
        {searchTerm && (
          <Box sx={{ mt: 2, display: 'flex', gap: 1, alignItems: 'center' }}>
            <Chip
              label={`${t('Products.Found', 'Found')}: ${filteredProductsCount} ${t('Products.Products', 'products')}`}
              color='primary'
              variant='outlined'
              size='small'
            />
            <Chip
              label={`${t('Products.Total', 'Total')}: ${totalProducts} ${t('Products.Products', 'products')}`}
              variant='outlined'
              size='small'
            />
            {filteredProductsCount === 0 && (
              <Typography variant='body2' color='text.secondary'>
                {t('Products.NoResults', 'No products found matching your search criteria.')}
              </Typography>
            )}
          </Box>
        )}

        {/* Multiple Selection Controls */}
        {multiple && (
          <Box sx={{ mt: 2, display: 'flex', gap: 1, alignItems: 'center' }}>
            <Button
              size='small'
              variant='outlined'
              onClick={handleSelectAll}
              disabled={filteredProductsCount === 0}
            >
              {t('Products.SelectAll', 'Select All')}
            </Button>
            <Button
              size='small'
              variant='outlined'
              onClick={handleClearSelection}
              disabled={selectedProducts.length === 0}
            >
              {t('Products.ClearSelection', 'Clear Selection')}
            </Button>
            {selectedProducts.length > 0 && (
              <Chip
                label={`${t('Products.Selected', 'Selected')}: ${selectedProducts.length}`}
                size='small'
              />
            )}
          </Box>
        )}
      </Box>

      {/* Tree View for Both Single and Multiple Selection */}
      <ProductTreeView
        sellers={sellersConfig}
        isLoading={isLoading}
        onProductCopy={multiple ? handleProductToggle : handleSingleProductSelect}
        selectedProducts={
          multiple
            ? selectedProducts.map(p => ({
                productId: p.productId.toString(),
                seller: p.seller,
              }))
            : []
        }
        onProductSelect={
          multiple
            ? (productId, seller) => {
                handleProductToggle({ seller, productId: productId });
              }
            : undefined
        }
        searchTerm={searchTerm}
        searchFilter={searchFilter}
        selectedSellerFilter={selectedSellerFilter}
        // onCategoryRefresh={handleRefreshCategory}
      />
    </CommonDialog>
  );
};

export default ProductSelectionModal;
