import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import DeleteIcon from '@mui/icons-material/Delete';

import { EDishDifficulty } from '~/types/IDish';
import { ESeller } from '~/types/IProduct';
import { EGenericSeller } from '~/types/IGenericProduct';
import { COURSE, CUISINE, DIETARY_CATEGORY, PREPARATION_METHOD } from '~/constants/dishes';
import ImageUpload from '~/components/ui/ImageUpload/ImageUpload';
import { EAllergen } from '~/types/IElement';
import { getAllergenDisplayName } from '~/utils/elements';
import { getSellerDisplayName } from '~/utils/sellers';
import { addCacheBustingToBucketImage } from '~/utils/imageUtils';
import { ProductSelectionModal } from '../../ProductSelection';
import { GenericProductSelectionModal } from '../../GenericProductSelection';
import { DishFormViewProps } from './types';

export const DishFormView: React.FC<DishFormViewProps> = ({
  open,
  onClose,
  formData,
  selectedProducts,
  productModalOpen,
  genericProductModalOpen,
  imageUrl,
  imageUrlInput,
  isEditMode,
  modalTitle,
  submitButtonText,
  dishId,
  totals,
  onInputChange,
  onImageUrlChange,
  onImageUploaded,
  onProductSelect,
  onGenericProductSelect,
  onRemoveProduct,
  onUpdateProductSize,
  onOpenProductModal,
  onCloseProductModal,
  onOpenGenericProductModal,
  onCloseGenericProductModal,
  onSubmit,
  onCancel,
  onImageDeleted,
  onProcessedImageChange,
  onProductClick,
}) => {
  const { t } = useTranslation();

  const getSizeFormatLabel = (sizeFormat: string): string => {
    const sizeFormatMap: Record<string, string> = {
      g: 'Sizes.g',
      ml: 'Sizes.ml',
      ud: 'Sizes.ud',
    };

    const translationKey = sizeFormatMap[sizeFormat.toLowerCase()];
    if (translationKey && translationKey.startsWith('Sizes.')) {
      return t(translationKey);
    }
    return sizeFormat;
  };

  const getUniqueSellers = () => {
    const sellers = new Set<string>();
    selectedProducts.forEach(sp => {
      if (sp.genericSeller) {
        sellers.add(sp.genericSeller);
      } else if (sp.seller) {
        sellers.add(sp.seller);
      }
    });
    return Array.from(sellers);
  };

  const getAllAllergensFromProducts = (): string[] => {
    const allAllergens: EAllergen[] = [];
    selectedProducts.forEach(sp => {
      if (sp?.allergens?.length) {
        sp.allergens.forEach((allergen: EAllergen) => {
          if (!allAllergens.includes(allergen)) {
            allAllergens.push(allergen);
          }
        });
      }
    });
    return allAllergens;
  };

  return (
    <Dialog open={open} onClose={onCancel} maxWidth='lg' fullWidth className='dish-form-modal'>
      <form onSubmit={onSubmit}>
        <DialogTitle>
          <Box display='flex' justifyContent='space-between' alignItems='center'>
            <Box display='flex' alignItems='center' gap={2}>
              <RestaurantIcon />
              <Typography variant='h6'>{modalTitle}</Typography>
            </Box>
            <IconButton
              aria-label='close'
              onClick={onCancel}
              sx={{
                color: theme => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          <Box sx={{ mt: 1 }}>
            {/* Basic Information Section */}
            <Box display='flex' justifyContent='space-between' alignItems='center' sx={{ mb: 1 }}>
              <Typography variant='h6'>
                {t('Dishes.BasicInformation', 'Basic Information')}
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isDisabled || false}
                    onChange={e => onInputChange('isDisabled', e.target.checked)}
                    size='small'
                  />
                }
                label='Is Disabled'
                sx={{
                  '& .MuiFormControlLabel-label': {
                    fontSize: '0.75rem',
                  },
                }}
              />
            </Box>

            <Box display='grid' gridTemplateColumns='1fr 1fr' gap={1} mb={2}>
              <Box display='flex' flexDirection='column' gap={1.5}>
                <TextField
                  fullWidth
                  label={'Nombre de Plato (Español)'}
                  value={formData.name}
                  onChange={e => onInputChange('name', e.target.value)}
                  required
                />
                <TextField
                  fullWidth
                  label={'Descripción (Español)'}
                  value={formData.description}
                  onChange={e => onInputChange('description', e.target.value)}
                  multiline
                  rows={3}
                />
                <TextField
                  fullWidth
                  label={'Receta (Español)'}
                  value={formData.recipe}
                  onChange={e => onInputChange('recipe', e.target.value)}
                  multiline
                  rows={8}
                  sx={{ height: '100%' }}
                />
              </Box>
              <Box display='flex' flexDirection='column' gap={1.5}>
                <TextField
                  fullWidth
                  label={'Dish Name (English)'}
                  value={formData.nameEn}
                  onChange={e => onInputChange('nameEn', e.target.value)}
                  required
                />
                <TextField
                  fullWidth
                  label={'Description (English)'}
                  value={formData.descriptionEn}
                  onChange={e => onInputChange('descriptionEn', e.target.value)}
                  multiline
                  rows={3}
                />
                <TextField
                  fullWidth
                  label={'Recipe (English)'}
                  value={formData.recipeEn}
                  onChange={e => onInputChange('recipeEn', e.target.value)}
                  multiline
                  rows={8}
                  sx={{ height: '100%' }}
                />
              </Box>
            </Box>

            {/* Two Column Layout: Additional Details and Cooking Instructions */}
            <Box
              display='grid'
              // gridTemplateColumns='2fr 1fr'
              gap={3}
              mb={2}
            >
              {/* Left Column: Additional Details */}
              <Box>
                <Typography variant='h6' sx={{ mb: 1 }}>
                  {t('Dishes.AdditionalDetails', 'Additional Details')}
                </Typography>

                <Box display='grid' gridTemplateColumns='1fr 1fr 1fr 1fr' gap={1} mb={1}>
                  <TextField
                    fullWidth
                    type='number'
                    inputProps={{ step: '1' }}
                    label={t('Dishes.PrepTime', 'Prep Time (min)')}
                    value={formData.prepTime}
                    onChange={e => {
                      const value = e.target.value;
                      if (value === '' || Number.isInteger(Number(value))) {
                        onInputChange('prepTime', value === '' ? '' : Number(value));
                      }
                    }}
                  />
                  <TextField
                    fullWidth
                    type='number'
                    label={t('Dishes.CookTime', 'Cook Time (min)')}
                    value={formData.cookTime}
                    onChange={e =>
                      onInputChange('cookTime', e.target.value === '' ? '' : Number(e.target.value))
                    }
                  />
                  <TextField
                    fullWidth
                    type='number'
                    label={'Min Portions'}
                    value={formData.minPortions}
                    onChange={e =>
                      onInputChange(
                        'minPortions',
                        e.target.value === '' ? '' : Number(e.target.value)
                      )
                    }
                  />
                  <TextField
                    fullWidth
                    type='number'
                    label={t('Dishes.ExpirationTime', 'Expiration Time (hours)')}
                    value={formData.expirationTime}
                    onChange={e =>
                      onInputChange(
                        'expirationTime',
                        e.target.value === '' ? '' : Number(e.target.value)
                      )
                    }
                  />
                </Box>

                <Box display='grid' gridTemplateColumns='1fr 1fr 1fr 1fr 1fr' gap={1} mb={1}>
                  <FormControl fullWidth>
                    <InputLabel>{t('Dishes.Course', 'Course')}</InputLabel>
                    <Select
                      value={formData.course}
                      onChange={e => onInputChange('course', e.target.value)}
                      label={t('Dishes.Course', 'Course')}
                    >
                      <MenuItem value=''>
                        <em>Select a course</em>
                      </MenuItem>
                      {COURSE.map(course => (
                        <MenuItem key={course.id} value={course.id}>
                          {course.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl fullWidth>
                    <InputLabel>{t('Dishes.Cuisine', 'Cuisine')}</InputLabel>
                    <Select
                      value={formData.cuisine}
                      onChange={e => onInputChange('cuisine', e.target.value)}
                      label={t('Dishes.Cuisine', 'Cuisine')}
                    >
                      <MenuItem value=''>
                        <em>Select a cuisine</em>
                      </MenuItem>
                      {CUISINE.map(cuisine => (
                        <MenuItem key={cuisine.id} value={cuisine.id}>
                          {cuisine.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl fullWidth>
                    <InputLabel>{t('Dishes.PreparationMethod', 'Preparation Method')}</InputLabel>
                    <Select
                      value={formData.preparationMethod}
                      onChange={e => onInputChange('preparationMethod', e.target.value)}
                      label={t('Dishes.PreparationMethod', 'Preparation Method')}
                    >
                      <MenuItem value=''>
                        <em>Select a preparation method</em>
                      </MenuItem>
                      {PREPARATION_METHOD.map(method => (
                        <MenuItem key={method.id} value={method.id}>
                          {method.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl fullWidth>
                    <InputLabel>{t('Dishes.DietaryCategory', 'Dietary Category')}</InputLabel>
                    <Select
                      value={formData.dietaryCategory}
                      onChange={e => onInputChange('dietaryCategory', e.target.value)}
                      label={t('Dishes.DietaryCategory', 'Dietary Category')}
                    >
                      {DIETARY_CATEGORY.map(category => (
                        <MenuItem key={category.id} value={category.id}>
                          {category.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl fullWidth>
                    <InputLabel>Difficulty</InputLabel>
                    <Select
                      value={formData.difficulty}
                      onChange={e => onInputChange('difficulty', e.target.value)}
                      label='Difficulty'
                    >
                      {Object.values(EDishDifficulty).map(difficulty => (
                        <MenuItem key={difficulty} value={difficulty}>
                          {difficulty}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <Box mb={2}>
                  <Typography variant='subtitle1' gutterBottom>
                    {t('Dishes.Image', 'Dish Image')}
                  </Typography>

                  {/* Image URL Input */}
                  <TextField
                    fullWidth
                    label={t('Dishes.ImageUrl', 'Image URL')}
                    value={imageUrlInput}
                    onChange={e => onImageUrlChange(e.target.value)}
                    placeholder='https://example.com/image.jpg'
                    sx={{ mb: 2 }}
                    helperText='Enter an image URL or upload an image below'
                  />

                  {/* Image Upload Component */}
                  <ImageUpload
                    onImageUploaded={onImageUploaded}
                    onImageDeleted={onImageDeleted}
                    currentImageUrl={imageUrl}
                    id={dishId} // Pass the dishId prop instead of undefined
                    onProcessedImageChange={onProcessedImageChange} // Add this prop
                  />
                </Box>
              </Box>

              {/* Right Column: Cooking Instructions */}
              <Box></Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Products Section */}
            {selectedProducts.length > 0 && (
              <Box sx={{ mb: 2 }} className='product-list'>
                <Typography variant='h6' sx={{ mb: 1 }}>
                  {t('Dishes.SelectedProducts', 'Selected Products')}
                </Typography>

                {selectedProducts.map((selectedProduct, index) => {
                  const isSizeInvalid = selectedProduct.size === 0;

                  const handleProductClick = () => {
                    const seller = selectedProduct.seller || selectedProduct.genericSeller;
                    seller && onProductClick(seller, selectedProduct.id);
                  };

                  return (
                    <Card
                      key={`${selectedProduct.id}-${selectedProduct.seller || selectedProduct.genericSeller}`}
                      sx={{ mb: 0.3 }}
                    >
                      <CardContent sx={{ py: 0.5, px: 0.5 }}>
                        <Box
                          display='grid'
                          gridTemplateColumns='3fr 1fr 1fr 1fr 1fr 1fr 1fr auto'
                          gap={0.5}
                          alignItems='center'
                        >
                          {/* Product Info */}
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.2,
                            }}
                          >
                            <Avatar
                              src={addCacheBustingToBucketImage(selectedProduct.image)}
                              alt={selectedProduct.name}
                              sx={{
                                width: 64,
                                height: 64,
                                flexShrink: 0,
                                alignSelf: 'center',
                                cursor: 'pointer',
                              }}
                              onClick={handleProductClick}
                            />
                            <Box
                              sx={{ minWidth: 0, cursor: 'pointer' }}
                              onClick={handleProductClick}
                            >
                              <Typography variant='body2' fontWeight='medium' noWrap>
                                {selectedProduct.name}
                              </Typography>
                              <Typography variant='caption' color='text.secondary' noWrap>
                                {!!selectedProduct.genericSeller
                                  ? `Generic: [${selectedProduct.genericProductsSellers && selectedProduct.genericProductsSellers?.map(gp => getSellerDisplayName(gp as ESeller)).join(', ')}]`
                                  : getSellerDisplayName(selectedProduct.seller!)}
                              </Typography>
                            </Box>
                          </Box>

                          {/* Editable Size Controls */}
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.1,
                            }}
                          >
                            <TextField
                              type='number'
                              value={selectedProduct.size}
                              onChange={e => {
                                const newSize = parseFloat(e.target.value);
                                onUpdateProductSize(index, newSize);
                              }}
                              size='small'
                              error={isSizeInvalid}
                              sx={{
                                width: 70,
                                '& .MuiInputBase-input': {
                                  textAlign: 'right',
                                  padding: '4px 2px',
                                  fontSize: '0.875rem',
                                },
                              }}
                            />

                            <Typography
                              variant='caption'
                              sx={{
                                minWidth: 35,
                                textAlign: 'center',
                                padding: '2px 4px',
                                fontSize: '0.7rem',
                                color: 'text.secondary',
                                border: '1px solid',
                                borderColor: 'grey.300',
                                borderRadius: 1,
                                backgroundColor: 'grey.50',
                              }}
                            >
                              {getSizeFormatLabel(selectedProduct.sizeFormat || '').substring(0, 2)}
                            </Typography>
                          </Box>

                          {/* Price and Sum */}
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                            <Typography variant='caption' color='text.secondary'>
                              Price €:
                            </Typography>
                            <Typography variant='caption' color='text.secondary'>
                              {selectedProduct.pricePerUnit
                                ? `${selectedProduct.pricePerUnit.toFixed(2)}`
                                : '-'}
                            </Typography>
                            <Typography variant='body2' fontWeight='medium'>
                              {selectedProduct.pricePerUnit &&
                              selectedProduct.size &&
                              selectedProduct.unitSize
                                ? `${((selectedProduct.pricePerUnit * selectedProduct.size) / selectedProduct.unitSize).toFixed(2)}`
                                : '-'}
                            </Typography>
                          </Box>

                          {/* Calories */}
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                            <Typography variant='caption' color='text.secondary'>
                              KCal:
                            </Typography>
                            <Typography variant='caption' color='text.secondary'>
                              {selectedProduct.caloriesPerUnit != null
                                ? `${selectedProduct.caloriesPerUnit.toFixed(2)} Kcal`
                                : '-'}
                            </Typography>
                            <Typography variant='body2' fontWeight='medium'>
                              {selectedProduct.caloriesPerUnit != null &&
                              selectedProduct.size &&
                              selectedProduct.unitSize
                                ? `${((selectedProduct.caloriesPerUnit * selectedProduct.size) / selectedProduct.unitSize).toFixed(2)} Kcal`
                                : '-'}
                            </Typography>
                          </Box>

                          {/* Protein */}
                          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography variant='caption' color='text.secondary'>
                              Protein:
                            </Typography>
                            <Typography variant='caption' color='text.secondary'>
                              {selectedProduct.proteinPerUnit != null
                                ? `${selectedProduct.proteinPerUnit.toFixed(2)} g`
                                : '-'}
                            </Typography>
                            <Typography variant='body2' fontWeight='medium'>
                              {selectedProduct.proteinPerUnit != null &&
                              selectedProduct.size &&
                              selectedProduct.unitSize != null
                                ? `${((selectedProduct.proteinPerUnit * selectedProduct.size) / selectedProduct.unitSize).toFixed(2)} g`
                                : '-'}
                            </Typography>
                          </Box>

                          {/* Fat */}
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                            <Typography variant='caption' color='text.secondary'>
                              Fat:
                            </Typography>
                            <Typography variant='caption' color='text.secondary'>
                              {selectedProduct.fatPerUnit != null
                                ? `${selectedProduct.fatPerUnit.toFixed(2)} g`
                                : '-'}
                            </Typography>
                            <Typography variant='body2' fontWeight='medium'>
                              {selectedProduct.fatPerUnit != null &&
                              selectedProduct.size &&
                              selectedProduct.unitSize != null
                                ? `${((selectedProduct.fatPerUnit * selectedProduct.size) / selectedProduct.unitSize).toFixed(2)} g`
                                : '-'}
                            </Typography>
                          </Box>

                          {/* Carbohydrates */}
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                            <Typography variant='caption' color='text.secondary'>
                              Carbs:
                            </Typography>
                            <Typography variant='caption' color='text.secondary'>
                              {selectedProduct.carbohydratesPerUnit != null
                                ? `${selectedProduct.carbohydratesPerUnit.toFixed(2)} g`
                                : '-'}
                            </Typography>
                            <Typography variant='body2' fontWeight='medium'>
                              {selectedProduct.carbohydratesPerUnit != null &&
                              selectedProduct.size &&
                              selectedProduct.unitSize != null
                                ? `${((selectedProduct.carbohydratesPerUnit * selectedProduct.size) / selectedProduct.unitSize).toFixed(2)} g`
                                : '-'}
                            </Typography>
                          </Box>

                          {/* Remove Button */}
                          <IconButton
                            size='small'
                            color='error'
                            onClick={() => onRemoveProduct(index)}
                            sx={{
                              p: 0.5,
                              '&:hover': {
                                backgroundColor: 'error.light',
                                color: 'error.contrastText',
                              },
                            }}
                          >
                            <DeleteIcon fontSize='small' />
                          </IconButton>
                        </Box>
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>
            )}

            {/* Add Product Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mb: 3 }}>
              <Button
                variant='contained'
                startIcon={<AddIcon />}
                onClick={onOpenProductModal}
                sx={{
                  backgroundColor: '#1976d2',
                  '&:hover': {
                    backgroundColor: '#1565c0',
                  },
                }}
              >
                {t('Dishes.AddProduct', 'Add Product')}
              </Button>

              <Button
                variant='contained'
                startIcon={<AddIcon />}
                onClick={onOpenGenericProductModal}
                sx={{
                  backgroundColor: '#4caf50',
                  '&:hover': {
                    backgroundColor: '#388e3c',
                  },
                }}
              >
                {t('Dishes.AddGenericProduct', 'Add Generic Product')}
              </Button>
            </Box>

            {/* Summary Section */}
            {isEditMode && selectedProducts.length > 0 && (
              <Box
                sx={{
                  mb: 3,
                  p: 2,
                  border: '1px solid #e0e0e0',
                  borderRadius: 1,
                  backgroundColor: '#fafafa',
                }}
              >
                <Typography variant='h6' sx={{ mb: 2 }}>
                  {'Dish Summary'}
                </Typography>

                <Box display='grid' gridTemplateColumns='1fr 1fr 1fr 1fr 1fr 2fr 2fr' gap={2}>
                  {/* Total Sum */}
                  <Box>
                    <Typography variant='body2' color='text.secondary'>
                      {'Price'}
                    </Typography>
                    <Typography variant='subtitle1' color='primary' fontWeight='bold'>
                      €{totals.totalPrice.toFixed(2)}
                    </Typography>
                  </Box>

                  {/* Calories */}
                  <Box>
                    <Typography variant='body2' color='text.secondary'>
                      {'KCal'}
                    </Typography>
                    <Typography variant='subtitle1' color='secondary' fontWeight='bold'>
                      {+totals.calories.toFixed(2)} kcal
                    </Typography>
                  </Box>
                  {/* Protein */}
                  <Box>
                    <Typography variant='body2' color='text.secondary'>
                      {'Protein'}
                    </Typography>
                    <Typography variant='subtitle1' color='secondary' fontWeight='bold'>
                      {+totals.protein.toFixed(2)} g
                    </Typography>
                  </Box>
                  {/* Fat */}
                  <Box>
                    <Typography variant='body2' color='text.secondary'>
                      {'Fat'}
                    </Typography>
                    <Typography variant='subtitle1' color='secondary' fontWeight='bold'>
                      {+totals.fat.toFixed(2)} g
                    </Typography>
                  </Box>
                  {/* Carbohydrates */}
                  <Box>
                    <Typography variant='body2' color='text.secondary'>
                      {'Carbs'}
                    </Typography>
                    <Typography variant='subtitle1' color='secondary' fontWeight='bold'>
                      {+totals.carbohydrates.toFixed(2)} g
                    </Typography>
                  </Box>

                  {/* Sellers */}
                  <Box>
                    <Typography variant='body2' color='text.secondary'>
                      {t('Dishes.Sellers', 'Sellers')}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {getUniqueSellers().map(seller => (
                        <Chip
                          key={seller}
                          label={
                            seller === EGenericSeller.GENERIC_PRODUCTS
                              ? 'Generic:'
                              : getSellerDisplayName(seller as ESeller)
                          }
                          size='small'
                          variant='outlined'
                          color='primary'
                        />
                      ))}
                    </Box>
                  </Box>

                  {/* Allergens */}
                  <Box>
                    <Typography variant='body2' color='text.secondary'>
                      {t('Dishes.Allergens', 'Allergens')}
                    </Typography>
                    {getAllAllergensFromProducts().length > 0 ? (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {getAllAllergensFromProducts().map(allergen => (
                          <Chip
                            key={allergen}
                            label={
                              t(`Elements.Allergens.${allergen}`) ||
                              getAllergenDisplayName(allergen as EAllergen)
                            }
                            size='small'
                            variant='outlined'
                            color='warning'
                          />
                        ))}
                      </Box>
                    ) : (
                      <Typography variant='body2' color='text.secondary'>
                        {t('Dishes.NoAllergens', 'No allergens')}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            )}

            {/* Product Selection Modal */}
            <ProductSelectionModal
              open={productModalOpen}
              onClose={onCloseProductModal}
              onProductSelect={onProductSelect}
            />

            {/* Generic Product Selection Modal */}
            <GenericProductSelectionModal
              open={genericProductModalOpen}
              onClose={onCloseGenericProductModal}
              onProductSelect={onGenericProductSelect}
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={onCancel} color='primary'>
            {t('common.Cancel', 'Cancel')}
          </Button>
          <Button type='submit' variant='contained' color='primary'>
            {submitButtonText}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
