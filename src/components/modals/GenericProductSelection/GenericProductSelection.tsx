import React, { useState, useMemo } from 'react';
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
import StoreIcon from '@mui/icons-material/Store';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { GenericProductTreeView } from '~/components/ui';

import {
  IGenericProduct,
  IGenericProductCopy,
  IGenericProductCategory,
} from '~/types/IGenericProduct';
import { useTranslation } from 'react-i18next';
import { CommonDialog } from '../CommonDialog/index';
import './genericProductSelectionModal.scss';
import { GenericProductSelectionModalProps } from './types';
import { selectGenericCategories, selectGenericProducts } from '~/store/genericProducts/selectors';
import { ESeller } from '~/types/IProduct';

// Add this local interface to avoid type conflicts
interface IGenericProductCopyESellers {
  seller: ESeller;
  productId: string;
}

const GenericProductSelectionModal: React.FC<GenericProductSelectionModalProps> = ({
  open,
  onClose,
  onProductSelect,
  multiple = false,
  title,
}) => {
  const { t } = useTranslation();

  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFilter, setSearchFilter] = useState<'all' | 'name' | 'description' | 'sizeFormat'>(
    'all'
  );

  // Multiple selection state - use the local interface
  const [selectedProducts, setSelectedProducts] = useState<IGenericProductCopyESellers[]>([]);

  const genericProductsList: IGenericProduct[] = useSelector(selectGenericProducts);
  const genericCategories = useSelector(selectGenericCategories);
  // Filter products based on search criteria
  const filteredProducts = useMemo(() => {
    if (!genericProductsList) return [];

    if (!searchTerm.trim()) {
      return genericProductsList;
    }

    const searchLower = searchTerm.toLowerCase();

    return genericProductsList.filter((product: IGenericProduct) => {
      switch (searchFilter) {
        case 'name':
          return product.name.toLowerCase().includes(searchLower);
        case 'description':
          return product.description?.toLowerCase().includes(searchLower) || false;
        case 'sizeFormat':
          return product.sizeFormat?.toLowerCase().includes(searchLower) || false;
        case 'all':
        default:
          return (
            product.name.toLowerCase().includes(searchLower) ||
            product.description?.toLowerCase().includes(searchLower) ||
            product.sizeFormat?.toLowerCase().includes(searchLower) ||
            false
          );
      }
    });
  }, [searchTerm, searchFilter, genericProductsList]);

  // Convert generic categories to IGenericProductCategory format
  const convertedGenericCategories = useMemo(() => {
    if (!genericCategories || !genericProductsList) return [];

    return genericCategories.map(genericCategory => {
      // Get products for this category
      let categoryProducts: IGenericProduct[] = [];

      if (genericCategory.genericProductIds && genericCategory.genericProductIds.length > 0) {
        // Filter products based on category's genericProducts array
        // Create a deep copy to avoid mutations
        const categoryProductIds = [...(genericCategory.genericProductIds || [])].map(id =>
          id?.toString()
        );

        categoryProducts = genericProductsList.filter(product => {
          const productId = product.id?.toString();
          return categoryProductIds.includes(productId);
        });
      } else {
        // If no specific products are assigned to this category,
        // show all products (this is a fallback)
        categoryProducts = [...genericProductsList]; // Create a copy
      }

      return {
        id: genericCategory.id,
        name: genericCategory.name,
        genericProductIds: categoryProducts.map(genericProduct => genericProduct.id?.toString()),
        categories: [],
      } as IGenericProductCategory;
    });
  }, [genericCategories, genericProductsList]);

  // Add debugging logs
  console.log('Generic Products Data:', {
    categories: genericCategories,
    products: genericProductsList,
    convertedCategories: convertedGenericCategories,
  });

  // Filter categories to only show those with matching products
  const getFilteredCategories = (
    categories: IGenericProductCategory[]
  ): IGenericProductCategory[] => {
    const filterCategoryRecursively = (
      category: IGenericProductCategory
    ): IGenericProductCategory | null => {
      // Get products using productIds instead of products
      const categoryProductIds = category.genericProductIds || [];
      const categoryProducts = genericProductsList.filter(product =>
        categoryProductIds.includes(product.id.toString())
      );

      const matchingProducts = categoryProducts.filter(product => {
        if (searchTerm.trim()) {
          const searchLower = searchTerm.toLowerCase();
          return (
            product.name.toLowerCase().includes(searchLower) ||
            (product.description && product.description.toLowerCase().includes(searchLower))
          );
        }
        return true;
      });

      // Recursively filter subcategories
      const filteredSubcategories = category.categories
        ? category.categories
            .map(filterCategoryRecursively)
            .filter((subcat): subcat is IGenericProductCategory => subcat !== null)
        : [];

      // Include category if it has matching products OR filtered subcategories
      const hasMatchingProducts = matchingProducts.length > 0;
      const hasValidSubcategories = filteredSubcategories.length > 0;

      if (hasMatchingProducts || hasValidSubcategories) {
        return {
          ...category,
          genericProductIds: matchingProducts.map(p => p.id.toString()), // Use productIds, not products
          categories: filteredSubcategories,
        };
      }

      return null;
    };

    return categories
      .map(filterCategoryRecursively)
      .filter((category): category is IGenericProductCategory => category !== null);
  };

  const filteredGenericCategories = getFilteredCategories(convertedGenericCategories);

  const filteredProductsCount = filteredProducts.length;
  const totalProducts = genericProductsList?.length || 0;
  const isLoading = false;

  // Only generic products seller configuration
  const sellersConfig = [
    {
      seller: ESeller.ANOTHER_SELLER, // FIX: Use ESeller instead of EGenericSeller
      name: t('Products.GenericProducts', 'Generic Products'),
      icon: <StoreIcon />,
      categories: filteredGenericCategories,
    },
  ];

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSearchFilterChange = (event: SelectChangeEvent) => {
    setSearchFilter(event.target.value as 'all' | 'name' | 'description' | 'sizeFormat');
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchFilter('all');
  };

  const handleClose = () => {
    setSearchTerm('');
    setSearchFilter('all');
    setSelectedProducts([]);
    onClose();
  };

  const handleProductToggle = (product: IGenericProductCopyESellers) => {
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
        seller: ESeller.ANOTHER_SELLER,
        productId: product.id,
      }))
    );
  };

  const handleClearSelection = () => {
    setSelectedProducts([]);
  };

  const handleConfirmSelection = () => {
    onProductSelect(selectedProducts as IGenericProductCopyESellers[]); // Cast to the expected type
    handleClose();
  };

  const handleSingleProductSelect = (product: IGenericProductCopyESellers) => {
    onProductSelect(product as IGenericProductCopy); // Cast to the expected type
    handleClose();
  };

  const dialogTitle =
    title ||
    (multiple
      ? t('Products.Select_generic_products_multiple', 'Select Generic Products (Multiple)')
      : t('Products.Select_generic_products', 'Select Generic Products'));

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
          {t('Products.SearchGenericProducts', 'Search Generic Products')}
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
            placeholder={t(
              'Products.SearchGenericProductsPlaceholder',
              'Search generic products...'
            )}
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
              <MenuItem value='description'>{t('Products.Description', 'Description')}</MenuItem>
              <MenuItem value='sizeFormat'>{t('Products.SizeFormat', 'Size Format')}</MenuItem>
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
                {t(
                  'Products.NoResults',
                  'No generic products found matching your search criteria.'
                )}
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

      {/* Replace ProductTreeView with GenericProductTreeView */}
      <GenericProductTreeView
        categories={filteredGenericCategories}
        isLoading={isLoading}
        selectedProducts={
          multiple
            ? selectedProducts.map(p => ({
                productId: p.productId.toString(),
                seller: ESeller.ANOTHER_SELLER,
              }))
            : []
        }
        onProductSelect={
          multiple
            ? (productId: string, seller: ESeller) => {
                handleProductToggle({
                  seller: ESeller.ANOTHER_SELLER,
                  productId: productId,
                });
              }
            : undefined
        }
        onProductCopy={
          multiple
            ? (params: { productId: string; seller: ESeller }) =>
                handleProductToggle({
                  seller: ESeller.ANOTHER_SELLER,
                  productId: params.productId,
                })
            : (params: { productId: string; seller: ESeller }) =>
                handleSingleProductSelect({
                  seller: ESeller.ANOTHER_SELLER,
                  productId: params.productId,
                })
        }
      />
    </CommonDialog>
  );
};

export default GenericProductSelectionModal;
export { GenericProductSelectionModal };
