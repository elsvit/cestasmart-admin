import React from 'react';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Chip,
  SelectChangeEvent,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { useTranslation } from 'react-i18next';

interface SearchSectionProps {
  searchTerm: string;
  searchFilter: 'all' | 'name' | 'difficulty' | 'tags';
  filteredDishesCount: number;
  totalDishesCount: number;
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSearchFilterChange: (event: SelectChangeEvent) => void;
  onClearSearch: () => void;
}

export const SearchSection: React.FC<SearchSectionProps> = ({
  searchTerm,
  searchFilter,
  filteredDishesCount,
  totalDishesCount,
  onSearchChange,
  onSearchFilterChange,
  onClearSearch,
}) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ mb: 1, p: 1 }}>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          placeholder={t('Dishes.SearchPlaceholder', 'Search dishes...')}
          value={searchTerm}
          onChange={onSearchChange}
          sx={{ flexGrow: 1, minWidth: 200 }}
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

        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>{t('Dishes.SearchBy', 'Search by')}</InputLabel>
          <Select
            value={searchFilter}
            label={t('Dishes.SearchBy', 'Search by')}
            onChange={onSearchFilterChange}
          >
            <MenuItem value='all'>{t('Dishes.AllFields', 'All fields')}</MenuItem>
            <MenuItem value='name'>{t('Dishes.Name', 'Name')}</MenuItem>
            <MenuItem value='difficulty'>{t('Dishes.Difficulty', 'Difficulty')}</MenuItem>
            <MenuItem value='tags'>{t('Dishes.Tags', 'Tags')}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Search Results Summary */}
      {searchTerm && (
        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant='body2' color='text.secondary'>
            {t('Dishes.SearchResults', 'Found')} {filteredDishesCount}{' '}
            {t('Dishes.Dishes', 'dishes')}
          </Typography>
          {filteredDishesCount !== totalDishesCount && (
            <Chip
              label={t('Dishes.Filtered', 'Filtered')}
              size='small'
              color='primary'
              variant='outlined'
            />
          )}
        </Box>
      )}
    </Box>
  );
};
