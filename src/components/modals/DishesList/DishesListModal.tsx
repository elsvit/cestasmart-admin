import React, { useState, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Card,
  CardContent,
  Avatar,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  RestaurantMenu as DishIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import { IReduxStore, AppDispatch } from '~/store/store';
import { IDish, EDishType } from '~/types/IDish';
import { removeDishAction } from '~/store/dishes';
import { IProduct, EProductsTypes, ESeller } from '~/types/IProduct';
import { EGenericSeller } from '~/types/IGenericProduct';
import { selectGenericProducts } from '~/store/genericProducts/selectors';
import { addCacheBustingToBucketImage } from '~/utils/imageUtils';

interface DishesListModalProps {
  open: boolean;
  onClose: () => void;
}

export const DishesListModal: React.FC<DishesListModalProps> = ({ open, onClose }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  const [searchTerm, setSearchTerm] = useState('');
  const [searchFilter, setSearchFilter] = useState<'all' | 'name' | 'difficulty' | 'tags'>('all');
  const [deletingDishId, setDeletingDishId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Add state for delete confirmation dialog
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [dishToDelete, setDishToDelete] = useState<IDish | null>(null);

  const dishesState = useSelector((state: IReduxStore) => state.dishes);
  const productsState = useSelector((state: IReduxStore) => state.products);
  const dishesList = dishesState?.[EDishType.DISH] || [];
  const genericProducts = useSelector(selectGenericProducts);

  // Filter dishes based on search criteria
  const filteredDishes = useMemo(() => {
    if (!searchTerm.trim()) {
      return dishesList;
    }

    const searchLower = searchTerm.toLowerCase();
    return dishesList.filter(dish => {
      switch (searchFilter) {
        case 'name':
          return dish.name.toLowerCase().includes(searchLower);
        case 'difficulty':
          return dish.difficulty?.toLowerCase().includes(searchLower);
        case 'tags':
          return dish.tags?.some(tag => tag.toLowerCase().includes(searchLower));
        case 'all':
        default:
          return (
            dish.name.toLowerCase().includes(searchLower) ||
            dish.difficulty?.toLowerCase().includes(searchLower) ||
            dish.tags?.some(tag => tag.toLowerCase().includes(searchLower)) ||
            dish.description?.toLowerCase().includes(searchLower)
          );
      }
    });
  }, [dishesList, searchTerm, searchFilter]);

  // Helper function to calculate nutritional values from products
  const calculateDishValues = (dish: IDish) => {
    if (!dish.products || dish.products.length === 0) {
      return {
        // protein: dish.protein || 0, // TODO: Add this back when we have the data
        // fat: dish.fat || 0,
        // carbohydrates: dish.carbohydrates || 0,
        // calories: dish.calories || 0,
        totalPrice: 0,
        totalCalories: 0,
      };
    }

    // Collect all products from different sellers
    const allProducts: IProduct[] = [];
    Object.values(ESeller).forEach(seller => {
      const sellerProducts = productsState[seller]?.[EProductsTypes.PRODUCT] || [];
      allProducts.push(...sellerProducts.map(product => ({ ...product, seller })));
    });

    // Calculate totals from products
    const totals = dish.products.reduce(
      (totals, dishProduct) => {
        let productId: string;
        let size: number = 1;
        let genericSeller: EGenericSeller | undefined;
        let seller: ESeller | undefined;

        if (typeof dishProduct === 'string') {
          productId = dishProduct;
        } else if (typeof dishProduct === 'object' && dishProduct !== null) {
          productId = dishProduct.id;
          size = dishProduct.size || 1;
          genericSeller = dishProduct.genericSeller;
          seller = dishProduct.seller;
        } else {
          return totals;
        }

        // Check if this is a generic product
        if (genericSeller) {
          const genericProduct = genericProducts.find(gp => gp.id === productId.toString());
          if (genericProduct) {
            // Calculate price for generic product based on matching products
            let genericProductPrice = 0;

            if (genericProduct.matchingProducts && genericProduct.matchingProducts.length > 0) {
              // Find matching products with price and size information
              const validMatchingProducts = genericProduct.matchingProducts
                .map(mp => {
                  const actualProduct = productsState[mp.seller as ESeller]?.[
                    EProductsTypes.PRODUCT
                  ]?.find((p: IProduct) => p.id === mp.id);
                  return actualProduct;
                })
                .filter(p => p && p.price && p.size && p.sizeFormat) as IProduct[];

              if (validMatchingProducts.length > 0) {
                // Calculate average price per unit
                let totalPricePerUnit = 0;
                let count = 0;

                validMatchingProducts.forEach(p => {
                  if (p.price && p.size && p.sizeFormat) {
                    let pricePerUnit = 0;

                    // Convert to base units and calculate price per 100 units
                    switch (p.sizeFormat.toLowerCase()) {
                      case 'kg':
                        pricePerUnit = (p.price / (p.size * 1000)) * 100; // Price per 100g
                        break;
                      case 'g':
                        pricePerUnit = (p.price / p.size) * 100; // Price per 100g
                        break;
                      case 'l':
                        pricePerUnit = (p.price / (p.size * 1000)) * 100; // Price per 100ml
                        break;
                      case 'ml':
                        pricePerUnit = (p.price / p.size) * 100; // Price per 100ml
                        break;
                      case 'ud':
                        pricePerUnit = p.price / p.size; // Price per 1 unit
                        break;
                      default:
                        pricePerUnit = p.price / p.size; // Default case
                    }

                    totalPricePerUnit += pricePerUnit;
                    count++;
                  }
                });

                if (count > 0) {
                  const averagePricePerUnit = totalPricePerUnit / count;

                  // Calculate total price based on the size format
                  switch ((genericProduct.sizeFormat || 'g').toLowerCase()) {
                    case 'kg':
                    case 'g':
                      genericProductPrice = (averagePricePerUnit / 100) * size; // Convert from per 100g to per 1g
                      break;
                    case 'l':
                    case 'ml':
                      genericProductPrice = (averagePricePerUnit / 100) * size; // Convert from per 100ml to per 1ml
                      break;
                    case 'ud':
                      genericProductPrice = averagePricePerUnit * size; // Already per 1 unit
                      break;
                    default:
                      genericProductPrice = (averagePricePerUnit / 100) * size; // Default to per 100 units
                  }
                }
              }

              return {
                calories: totals.calories,
                protein: totals.protein,
                fat: totals.fat,
                carbohydrates: totals.carbohydrates,
                totalPrice: totals.totalPrice + genericProductPrice,
              };
            }
          }
        } else {
          // Regular product calculation (existing logic)
          const product = allProducts.find(p => p.id.toString() === productId.toString());
          if (product) {
            return {
              calories: totals.calories + (product.calories || 0) * size,
              protein: totals.protein + (product.protein || 0) * size,
              fat: totals.fat + (product.fat || 0) * size,
              carbohydrates: totals.carbohydrates + (product.carbohydrates || 0) * size,
              totalPrice: totals.totalPrice + (product.price || 0) * size,
            };
          }
        }
        return totals;
      },
      { calories: 0, protein: 0, fat: 0, carbohydrates: 0, totalPrice: 0 }
    );

    return totals;
  };

  // Handle delete button click - show confirmation dialog
  const handleDeleteClick = (dish: IDish) => {
    setDishToDelete(dish);
    setDeleteConfirmOpen(true);
  };

  // Handle delete confirmation
  const handleConfirmDelete = async () => {
    if (!dishToDelete) return;

    setDeletingDishId(dishToDelete.id);
    setDeleteError(null);
    setDeleteConfirmOpen(false);

    try {
      await dispatch(removeDishAction(dishToDelete.id) as any);
    } catch (error) {
      console.error('Error deleting dish:', error);
      setDeleteError(`Failed to delete dish: ${dishToDelete.name}`);
    } finally {
      setDeletingDishId(null);
      setDishToDelete(null);
    }
  };

  // Handle cancel delete
  const handleCancelDelete = () => {
    setDeleteConfirmOpen(false);
    setDishToDelete(null);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSearchFilterChange = (event: SelectChangeEvent) => {
    setSearchFilter(event.target.value as 'all' | 'name' | 'difficulty' | 'tags');
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchFilter('all');
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth='lg'
        fullWidth
        aria-labelledby='dishes-list-dialog-title'
      >
        <DialogTitle id='dishes-list-dialog-title'>
          <Box display='flex' justifyContent='space-between' alignItems='center'>
            <Typography variant='h6'>
              {t('Dishes.AllDishes', 'All Dishes')} ({dishesList.length})
            </Typography>
            <IconButton
              aria-label='close'
              onClick={onClose}
              sx={{
                color: theme => theme.palette.grey[500],
              }}
            >
              <ClearIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          {/* Search Section */}
          <Box sx={{ mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1, boxShadow: 1 }}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
              <TextField
                placeholder={t('Dishes.SearchPlaceholder', 'Search dishes...')}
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
                <InputLabel>{t('Dishes.SearchBy', 'Search by')}</InputLabel>
                <Select
                  value={searchFilter}
                  label={t('Dishes.SearchBy', 'Search by')}
                  onChange={handleSearchFilterChange}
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
                  {t('Dishes.SearchResults', 'Found')} {filteredDishes.length}{' '}
                  {t('Dishes.Dishes', 'dishes')}
                </Typography>
                {filteredDishes.length !== dishesList.length && (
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

          {/* Error Alert */}
          {deleteError && (
            <Alert severity='error' sx={{ mb: 2 }}>
              {deleteError}
            </Alert>
          )}

          {/* Dishes List */}
          <Box sx={{ display: 'grid', gap: 2, maxHeight: '60vh', overflow: 'auto' }}>
            {filteredDishes.map(dish => {
              const dishValues = calculateDishValues(dish);
              const isDeleting = deletingDishId === dish.id;

              return (
                <Card key={dish.id} sx={{ position: 'relative' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                      <Avatar
                        src={addCacheBustingToBucketImage(dish.thumbnail || dish.image)}
                        alt={dish.name}
                        sx={{ width: 64, height: 64, flexShrink: 0 }}
                      >
                        <DishIcon />
                      </Avatar>

                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        {/* Dish Name */}
                        <Typography variant='h6' sx={{ mb: 1 }}>
                          {dish.name}
                        </Typography>

                        {/* Description */}
                        {dish.description && (
                          <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
                            {dish.description}
                          </Typography>
                        )}

                        <Box sx={{ display: 'flex', gap: 2, mb: 1, flexWrap: 'wrap' }}>
                          {dishValues.totalPrice > 0 && (
                            <Chip
                              label={`€${dishValues.totalPrice.toFixed(2)}`}
                              size='small'
                              color='primary'
                            />
                          )}
                          {/* <Chip
                            label={`P: ${dishValues.protein?.toFixed(1) || '-'}g`}
                            size='small'
                            variant='outlined'
                          />
                          <Chip
                            label={`C: ${dishValues.carbohydrates?.toFixed(1) || '-'}g`}
                            size='small'
                            variant='outlined'
                          />
                          <Chip
                            label={`F: ${dishValues.fat?.toFixed(1) || '-'}g`}
                            size='small'
                            variant='outlined'
                          /> */}
                          {dish.difficulty && (
                            <Chip
                              label={dish.difficulty}
                              size='small'
                              color={
                                dish.difficulty === 'Easy'
                                  ? 'success'
                                  : dish.difficulty === 'Medium'
                                    ? 'warning'
                                    : 'error'
                              }
                            />
                          )}
                        </Box>

                        {/* Tags */}
                        {dish.tags && dish.tags.length > 0 && (
                          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                            {dish.tags.map((tag, index) => (
                              <Chip key={index} label={tag} size='small' variant='outlined' />
                            ))}
                          </Box>
                        )}
                      </Box>

                      {/* Delete Button */}
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {isDeleting ? (
                          <CircularProgress size={24} />
                        ) : (
                          <IconButton
                            color='error'
                            onClick={() => handleDeleteClick(dish)}
                            title={`Delete ${dish.name}`}
                          >
                            <DeleteIcon />
                          </IconButton>
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
          </Box>

          {/* No Results */}
          {filteredDishes.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant='h6' color='text.secondary'>
                {searchTerm
                  ? t('Dishes.NoSearchResults', 'No dishes found matching your search')
                  : t('Dishes.NoDishes', 'No dishes available')}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} variant='outlined'>
            {t('common.Close', 'Close')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={handleCancelDelete}
        aria-labelledby='delete-dish-confirm-dialog-title'
        aria-describedby='delete-dish-confirm-dialog-description'
      >
        <DialogTitle id='delete-dish-confirm-dialog-title'>
          {t('Dishes.DeleteDish', 'Delete Dish')}: {dishToDelete?.name}
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{dishToDelete?.name}"? This action will:
          </Typography>
          <Box component='ul' sx={{ mt: 1, pl: 2 }}>
            <Typography component='li'>
              Remove the dish from all categories and subcategories
            </Typography>
            <Typography component='li'>Permanently delete the dish from the system</Typography>
            <Typography component='li'>This action cannot be undone</Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete} variant='outlined'>
            {t('common.Cancel', 'Cancel')}
          </Button>
          <Button onClick={handleConfirmDelete} variant='contained' color='error' autoFocus>
            {t('common.DeleteDish', 'Delete Dish')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
