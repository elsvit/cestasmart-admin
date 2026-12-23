import React from 'react';
import {
  Box,
  Typography,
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
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { useTranslation } from 'react-i18next';
import { ESeller } from '~/types/IProduct';

interface SearchSectionProps {
  searchTerm: string;
  searchFilter: 'all' | 'name' | 'brand' | 'packaging';
  selectedSellerFilter: ESeller | 'all';
  filteredProductsCount: number;
  totalProducts: number;
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSearchFilterChange: (event: SelectChangeEvent) => void;
  onSellerFilterChange: (event: SelectChangeEvent) => void;
  onClearSearch: () => void;
}

export const SearchSection: React.FC<SearchSectionProps> = ({
  searchTerm,
  searchFilter,
  selectedSellerFilter,
  filteredProductsCount,
  totalProducts,
  onSearchChange,
  onSearchFilterChange,
  onSellerFilterChange,
  onClearSearch,
}) => {
  const { t } = useTranslation();

  return (
    <Box className='search-section'>
      <Typography variant='h6' className='search-title'>
        {t('Products.SearchProducts', 'Search Products')}
      </Typography>

      <Box className='search-controls'>
        <TextField
          placeholder={t('Products.SearchPlaceholder', 'Search products...')}
          value={searchTerm}
          onChange={onSearchChange}
          className='search-input'
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: searchTerm && (
              <InputAdornment position='end'>
                <Button size='small' onClick={onClearSearch} sx={{ minWidth: 'auto', p: 0.5 }}>
                  <ClearIcon fontSize='small' />
                </Button>
              </InputAdornment>
            ),
          }}
        />

        <FormControl className='search-filter'>
          <InputLabel>{t('Products.SearchBy', 'Search by')}</InputLabel>
          <Select
            value={searchFilter}
            label={t('Products.SearchBy', 'Search by')}
            onChange={onSearchFilterChange}
          >
            <MenuItem value='all'>{t('Products.AllFields', 'All fields')}</MenuItem>
            <MenuItem value='name'>{t('Products.Name', 'Name')}</MenuItem>
            <MenuItem value='brand'>{t('Products.Brand', 'Brand')}</MenuItem>
            <MenuItem value='packaging'>{t('Products.Packaging', 'Packaging')}</MenuItem>
          </Select>
        </FormControl>

        <FormControl className='seller-filter'>
          <InputLabel>{t('Products.Seller', 'Seller')}</InputLabel>
          <Select
            value={selectedSellerFilter}
            label={t('Products.Seller', 'Seller')}
            onChange={onSellerFilterChange}
          >
            <MenuItem value='all'>{t('Products.AllSellers', 'All sellers')}</MenuItem>
            <MenuItem value={ESeller.ANOTHER_SELLER}>General</MenuItem>
            <MenuItem value={ESeller.MERCADONA}>{t('Products.Mercadona')}</MenuItem>
            <MenuItem value={ESeller.CARREFOUR}>{t('Products.Carrefour', 'Carrefour')}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Search Results Summary */}
      {searchTerm && (
        <Box className='search-results'>
          <Chip
            label={`${t('Products.Found', 'Found')}: ${filteredProductsCount} ${t('Products.Products', 'products')}`}
            color='primary'
            variant='outlined'
            className='result-chip'
          />
          <Chip
            label={`${t('Products.Total', 'Total')}: ${totalProducts} ${t('Products.Products', 'products')}`}
            color='primary'
            variant='outlined'
            className='result-chip'
          />
          {filteredProductsCount === 0 && (
            <Typography variant='body2' className='no-results-text'>
              {t('Products.NoResults', 'No products found matching your search criteria.')}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
};
