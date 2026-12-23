import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  Avatar,
  Chip,
  Autocomplete,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';

import { IProduct, ESeller } from '~/types/IProduct';
import { EVitamin, EMineral, EAllergen } from '~/types/IElement';
import { VITAMINS, MINERALS, ALLERGENS } from '~/constants/elements';
import { SIZE_FORMATS, PACKAGING_OPTIONS } from '~/constants/sizes';
import { ESizeFormat, EPackaging } from '~/types/ISizes';
import { addProductAction, updateProductAction } from '~/store/products';
import { AppDispatch } from '~/store/store';
import { ArrowRightIcon } from '~/assets/icons';
import { ProductFormData, InitialProductData, FormErrors, ProductFormModalProps } from './types';
import './productFormModal.scss';
import { Zoom } from '~/components/ui';
import { getSellerDisplayName } from '~/utils/sellers';
import { addCacheBustingToBucketImage } from '~/utils/imageUtils';

// Constants
const PRODUCT_STRING_MAX_LENGTH = 150;

const ProductFormModal: React.FC<ProductFormModalProps> = ({
  open,
  onClose,
  seller,
  // categoryId,
  mode,
  product,
  initialProductData,
  onSubmit,
  renderHeaderRight,
  renderRightBlock,
  onArrowClick,
  isRightBlockVisible = false,
  rightBlockType = 'image',
}) => {
  const { t } = useTranslation();
  const caloriesInputRef = useRef<HTMLInputElement>(null);

  // Create lists for the selectors using the new function-based approach
  const vitaminsList = VITAMINS(t);
  const mineralsList = MINERALS(t);
  const allergensList = ALLERGENS(t);
  const sizeFormatsList = SIZE_FORMATS(t);
  const packagingOptionsList = PACKAGING_OPTIONS(t);

  const [formData, setFormData] = useState<ProductFormData>({
    seller: seller,
    name: '',
    brand: '',
    quantity: 1,
    packaging: EPackaging.PIEZA, // Default value
    sizeFormat: ESizeFormat.UD, // Changed from ESizeFormat.UD to ESizeFormat.KG
    size: 0,
    image: '',
    thumbnail: '',
    price: 0,
    protein: undefined,
    fat: undefined,
    carbohydrates: undefined,
    calories: undefined,
    salt: undefined,
    sugar: undefined,
    fiber: undefined,
    saturatedFat: undefined,
    monounsaturatedFat: undefined,
    polyunsaturatedFat: undefined,
    cholesterol: undefined,
    sodium: undefined,
    vitamins: [], // Initialize as empty array
    minerals: [], // Initialize as empty array
    allergens: [], // Initialize as empty array
    storageConditions: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [imageZoom, setImageZoom] = useState(1);

  // Helper function to parse array from string (for backward compatibility)
  const parseArrayFromString = <T extends string>(
    value: string | T[] | undefined,
    enumValues: Record<string, T>
  ): T[] => {
    if (!value) return [];

    // If value is already an array, return it directly
    if (Array.isArray(value)) {
      return value.filter(item => Object.values(enumValues).includes(item));
    }

    // If value is a string, try to parse it
    if (typeof value === 'string') {
      try {
        // Try to parse as JSON first (for new format)
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) {
          return parsed.filter(item => Object.values(enumValues).includes(item));
        }
      } catch {
        // If not JSON, treat as comma-separated string (old format)
        return value
          .split(',')
          .map(v => v.trim() as T)
          .filter(v => Object.values(enumValues).includes(v));
      }
    }

    return [];
  };

  // Helper function to convert string to enum value
  const convertToEnum = <T extends Record<string, string>>(
    value: string | undefined,
    enumObj: T
  ): T[keyof T] | undefined => {
    if (!value) return undefined;
    return Object.values(enumObj).find(enumValue => enumValue === value) as T[keyof T] | undefined;
  };

  // Initialize form data based on mode
  useEffect(() => {
    if (mode === 'edit' && product) {
      // Parse arrays from strings for backward compatibility
      const vitaminsArray = parseArrayFromString(product.vitamins as any, EVitamin);
      const mineralsArray = parseArrayFromString(product.minerals as any, EMineral);
      const allergensArray = parseArrayFromString(product.allergens as any, EAllergen);

      // Convert packaging and sizeFormat to enum values
      const packagingEnum =
        convertToEnum(product.packaging || undefined, EPackaging) || EPackaging.PIEZA;
      const sizeFormatEnum =
        convertToEnum(product.sizeFormat || undefined, ESizeFormat) || ESizeFormat.UD;

      setFormData({
        seller: product.seller || '',
        name: product.name,
        brand: product.brand || '',
        quantity: product.quantity,
        packaging: packagingEnum,
        sizeFormat: sizeFormatEnum,
        size: product.size || 0,
        image: product.image || '',
        thumbnail: product.thumbnail || '',
        price: product.price || 0,
        protein: product.protein != null ? product.protein : undefined,
        fat: product.fat != null ? product.fat : undefined,
        carbohydrates: product.carbohydrates != null ? product.carbohydrates : undefined,
        calories: product.calories != null ? product.calories : undefined,
        salt: product.salt != null ? product.salt : undefined,
        sugar: product.sugar != null ? product.sugar : undefined,
        fiber: product.fiber != null ? product.fiber : undefined,
        saturatedFat: product.saturatedFat != null ? product.saturatedFat : undefined,
        monounsaturatedFat:
          product.monounsaturatedFat != null ? product.monounsaturatedFat : undefined,
        polyunsaturatedFat:
          product.polyunsaturatedFat != null ? product.polyunsaturatedFat : undefined,
        cholesterol: product.cholesterol != null ? product.cholesterol : undefined,
        sodium: product.sodium != null ? product.sodium : undefined,
        vitamins: vitaminsArray,
        minerals: mineralsArray,
        allergens: allergensArray,
        storageConditions: product.storageConditions || '',
      });
    } else if (mode === 'add' && initialProductData) {
      // For initialProductData, we can directly use the arrays since they're properly typed
      const packagingEnum =
        convertToEnum(initialProductData.packaging, EPackaging) || EPackaging.PIEZA;
      const sizeFormatEnum =
        convertToEnum(initialProductData.sizeFormat, ESizeFormat) || ESizeFormat.UD;

      setFormData(prev => ({
        ...prev,
        name: initialProductData.name || '',
        brand: initialProductData.brand || '',
        quantity: initialProductData.quantity || 1,
        packaging: packagingEnum,
        sizeFormat: sizeFormatEnum,
        size: initialProductData.size || 0,
        image: initialProductData.image || '',
        thumbnail: initialProductData.thumbnail || '',
        price: initialProductData.price || 0,
        protein: initialProductData.protein != null ? initialProductData.protein : undefined,
        fat: initialProductData.fat != null ? initialProductData.fat : undefined,
        carbohydrates:
          initialProductData.carbohydrates != null ? initialProductData.carbohydrates : undefined,
        calories: initialProductData.calories != null ? initialProductData.calories : undefined,
        salt: initialProductData.salt != null ? initialProductData.salt : undefined,
        sugar: initialProductData.sugar != null ? initialProductData.sugar : undefined,
        fiber: initialProductData.fiber != null ? initialProductData.fiber : undefined,
        saturatedFat:
          initialProductData.saturatedFat != null ? initialProductData.saturatedFat : undefined,
        monounsaturatedFat:
          initialProductData.monounsaturatedFat != null
            ? initialProductData.monounsaturatedFat
            : undefined,
        polyunsaturatedFat:
          initialProductData.polyunsaturatedFat != null
            ? initialProductData.polyunsaturatedFat
            : undefined,
        cholesterol:
          initialProductData.cholesterol != null ? initialProductData.cholesterol : undefined,
        sodium: initialProductData.sodium != null ? initialProductData.sodium : undefined,
        vitamins: initialProductData.vitamins || [], // Direct array assignment
        minerals: initialProductData.minerals || [], // Direct array assignment
        allergens: initialProductData.allergens || [], // Direct array assignment
        storageConditions: initialProductData.storageConditions || '',
      }));
    }
  }, [mode, product, initialProductData, seller, open]);

  // Focus Calories field when modal opens (for edit mode)
  useEffect(() => {
    if (open && mode === 'edit' && caloriesInputRef.current) {
      const timer = setTimeout(() => {
        caloriesInputRef.current?.focus();
        caloriesInputRef.current?.select();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [open, mode]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Common validations for both add and edit modes
    if (!formData.name.trim()) {
      newErrors.name = t('Products.Name') + ' ' + t('common.Required', 'is required');
    } else if (formData.name.length > PRODUCT_STRING_MAX_LENGTH) {
      newErrors.name = t('Products.Name') + ' ' + t('common.TooLong', 'is too long');
    }

    if (!formData.size) {
      newErrors.size = t('Products.Size') + ' ' + t('common.Required', 'is required');
    }

    if (!formData.price) {
      newErrors.price = t('Products.Price') + ' ' + t('common.Required', 'is required');
    }

    if (!formData.quantity) {
      newErrors.quantity = t('Products.Quantity') + ' ' + t('common.Required', 'is required');
    }

    // Additional validations for both add and edit modes (making them consistent)
    if (formData.quantity < 1) {
      newErrors.quantity = 'Quantity must be at least 1';
    }

    if (!formData.packaging) {
      newErrors.packaging = 'Packaging is required';
    }

    if (!formData.sizeFormat) {
      newErrors.sizeFormat = 'Size format is required';
    }

    if (formData.size < 0) {
      newErrors.size = 'Size must be non-negative';
    }

    if (formData.price < 0) {
      newErrors.price = 'Price must be non-negative';
    }

    // Nutritional validations (for both modes)
    if (formData.protein != null && formData.protein < 0) {
      newErrors.protein = 'Protein must be non-negative';
    }
    if (formData.fat != null && formData.fat < 0) {
      newErrors.fat = 'Fat must be non-negative';
    }
    if (formData.carbohydrates != null && formData.carbohydrates < 0) {
      newErrors.carbohydrates = 'Carbohydrates must be non-negative';
    }
    if (formData.calories != null && formData.calories < 0) {
      newErrors.calories = 'Calories must be non-negative';
    }
    if (formData.salt != null && formData.salt < 0) {
      newErrors.salt = 'Salt must be non-negative';
    }
    if (formData.sugar != null && formData.sugar < 0) {
      newErrors.sugar = 'Sugar must be non-negative';
    }
    if (formData.fiber != null && formData.fiber < 0) {
      newErrors.fiber = 'Fiber must be non-negative';
    }
    if (formData.saturatedFat != null && formData.saturatedFat < 0) {
      newErrors.saturatedFat = 'Saturated fat must be non-negative';
    }
    if (formData.monounsaturatedFat != null && formData.monounsaturatedFat < 0) {
      newErrors.monounsaturatedFat = 'Monounsaturated fat must be non-negative';
    }
    if (formData.polyunsaturatedFat != null && formData.polyunsaturatedFat < 0) {
      newErrors.polyunsaturatedFat = 'Polyunsaturated fat must be non-negative';
    }
    if (formData.cholesterol != null && formData.cholesterol < 0) {
      newErrors.cholesterol = 'Cholesterol must be non-negative';
    }
    if (formData.sodium != null && formData.sodium < 0) {
      newErrors.sodium = 'Sodium must be non-negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    field: keyof ProductFormData,
    value:
      | string
      | number
      | undefined
      | EVitamin[]
      | EMineral[]
      | EAllergen[]
      | EPackaging
      | ESizeFormat
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  // New function to handle nutritional value inputs with 2 decimal place limit
  const handleNutritionalInputChange = (field: keyof ProductFormData, value: string) => {
    // Allow empty string to clear the field
    if (value === '') {
      handleInputChange(field, undefined);
      return;
    }

    // Check if the input has more than 2 decimal places
    const decimalMatch = value.match(/\.(\d+)$/);
    if (decimalMatch && decimalMatch[1].length > 2) {
      // Truncate to 2 decimal places
      const truncatedValue = parseFloat(value).toFixed(2);
      handleInputChange(field, Number(truncatedValue));
    } else {
      // Check if it's a valid number
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        handleInputChange(field, numValue);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // No need to convert arrays to strings since IProduct now expects arrays
      onSubmit(formData, seller);
      handleCancel();
    }
  };

  const handleCancel = () => {
    setFormData({
      seller: seller,
      name: '',
      brand: '',
      quantity: 1,
      packaging: EPackaging.PIEZA,
      sizeFormat: ESizeFormat.UD, // Changed from ESizeFormat.UD to ESizeFormat.KG
      size: 0,
      image: '',
      thumbnail: '',
      price: 0,
      protein: undefined,
      fat: undefined,
      carbohydrates: undefined,
      calories: undefined,
      salt: undefined,
      sugar: undefined,
      fiber: undefined,
      saturatedFat: undefined,
      monounsaturatedFat: undefined,
      polyunsaturatedFat: undefined,
      cholesterol: undefined,
      sodium: undefined,
      vitamins: [], // Reset to empty array
      minerals: [], // Reset to empty array
      allergens: [], // Reset to empty array
      storageConditions: '',
    });
    setErrors({});
    onClose();
  };

  // Get nutritional label based on size format and nutrient type
  const getNutritionalLabel = (nutrient: string, sizeFormat: string): string => {
    return `${nutrient} **`;
  };

  // Get format display text for bottom of modal
  const getFormatDisplayText = (sizeFormat: string): string => {
    const format = sizeFormat.toLowerCase();

    if (format === 'l' || format === 'ml') {
      return '** - per 100ml';
    } else if (format === 'kg' || format === 'g') {
      return '** - per 100g';
    } else {
      return `** - per 1${format}`;
    }
  };

  // Handle form key down to prevent submit on Enter and move to next field
  const handleFormKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const activeElement = document.activeElement as HTMLElement;
      if (activeElement && activeElement.tagName === 'INPUT') {
        const form = event.currentTarget;
        const inputs = Array.from(
          form.querySelectorAll('input, textarea, select')
        ) as HTMLElement[];
        const currentIndex = inputs.indexOf(activeElement);
        const nextInput = inputs[currentIndex + 1];
        if (nextInput) {
          nextInput.focus();
          if (nextInput instanceof HTMLInputElement && nextInput.type === 'text') {
            nextInput.select();
          }
        }
      }
    }
  };

  const isFormValid = () => {
    return formData.name.trim() && formData.size > 0 && formData.price > 0 && formData.quantity > 0;
  };

  const handleZoomIn = () => {
    setImageZoom(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setImageZoom(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleZoomReset = () => {
    setImageZoom(1);
  };

  return (
    <div className='product-form-modal-wrapper'>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth={isRightBlockVisible && renderRightBlock ? 'xl' : 'md'}
        fullWidth
        className={`product-form-modal ${isRightBlockVisible && renderRightBlock ? 'with-right-block' : ''}`}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                src={addCacheBustingToBucketImage(formData.thumbnail || formData.image)}
                alt={formData.name}
              >
                {formData.name.charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant='h6'>
                {mode === 'add' ? t('common.Add', 'Add') : t('common.Edit', 'Edit')}{' '}
                {t('common.Product', 'Product')} - {getSellerDisplayName(seller)}
              </Typography>
            </Box>
            <IconButton
              aria-label='close'
              onClick={handleCancel}
              sx={{
                color: theme => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          <Box sx={{ display: 'flex', gap: 2, height: '100%' }}>
            {/* Left side - Form content */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
                {/* Unified compact layout for both add and edit modes */}

                {/* First Block: Name (2/3 width) and Brand */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 2, mb: 1.5 }}>
                  <TextField
                    label={t('Products.Name')}
                    value={formData.name}
                    onChange={e => handleInputChange('name', e.target.value)}
                    fullWidth
                    required
                    error={!!errors.name}
                    helperText={errors.name}
                    inputProps={{ maxLength: PRODUCT_STRING_MAX_LENGTH }}
                  />

                  <TextField
                    label={t('Products.Brand')}
                    value={formData.brand}
                    onChange={e => handleInputChange('brand', e.target.value)}
                    fullWidth
                    error={!!errors.brand}
                    helperText={errors.brand}
                    inputProps={{ maxLength: PRODUCT_STRING_MAX_LENGTH }}
                  />
                </Box>

                {/* Second Block: Size, SizeFormat, Quantity */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 1.5 }}>
                  <TextField
                    label={t('Products.Size')}
                    type='number'
                    value={formData.size}
                    onChange={e => handleInputChange('size', Number(e.target.value))}
                    fullWidth
                    required
                    error={!!errors.size}
                    helperText={errors.size}
                    // inputProps={{ min: 0, step: 0.01 }}
                  />

                  <FormControl fullWidth required error={!!errors.sizeFormat}>
                    <InputLabel>{t('Products.Size_Format')}</InputLabel>
                    <Select
                      value={formData.sizeFormat}
                      label={t('Products.Size_Format')}
                      onChange={e => handleInputChange('sizeFormat', e.target.value as ESizeFormat)}
                    >
                      {sizeFormatsList.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.sizeFormat && (
                      <Typography variant='caption' color='error'>
                        {errors.sizeFormat}
                      </Typography>
                    )}
                  </FormControl>

                  <TextField
                    label={t('Products.Quantity')}
                    type='number'
                    value={formData.quantity}
                    onChange={e => handleInputChange('quantity', Number(e.target.value))}
                    fullWidth
                    required
                    error={!!errors.quantity}
                    helperText={errors.quantity}
                    inputProps={{ min: 1 }}
                  />
                </Box>

                {/* Third Block: Price, Calories, Packaging */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 1.5 }}>
                  <FormControl fullWidth required error={!!errors.packaging}>
                    <InputLabel>{t('Products.Packaging')}</InputLabel>
                    <Select
                      value={formData.packaging}
                      label={t('Products.Packaging')}
                      onChange={e => handleInputChange('packaging', e.target.value as EPackaging)}
                    >
                      {packagingOptionsList.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.packaging && (
                      <Typography variant='caption' color='error'>
                        {errors.packaging}
                      </Typography>
                    )}
                  </FormControl>

                  <TextField
                    label={t('Products.Price')}
                    type='number'
                    value={formData.price}
                    onChange={e => handleInputChange('price', Number(e.target.value))}
                    fullWidth
                    required
                    error={!!errors.price}
                    helperText={errors.price}
                    // inputProps={{ min: 0, step: 0.01 }}
                  />

                  <TextField
                    ref={mode === 'edit' ? caloriesInputRef : undefined}
                    label={getNutritionalLabel(t('common.Calories'), formData.sizeFormat)}
                    type='number'
                    value={formData.calories}
                    onChange={e =>
                      handleInputChange(
                        'calories',
                        e.target.value === '' ? undefined : Number(e.target.value)
                      )
                    }
                    fullWidth
                    error={!!errors.calories}
                    helperText={errors.calories}
                    autoFocus={mode === 'edit'}
                    // inputProps={{ min: 0, step: 0.1 }}
                  />
                </Box>

                {/* Fourth Block: Protein, Fat, Carbohydrates */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 1.5 }}>
                  <TextField
                    label={getNutritionalLabel(t('common.Protein'), formData.sizeFormat)}
                    type='number'
                    value={formData.protein}
                    onChange={e => handleNutritionalInputChange('protein', e.target.value)}
                    error={!!errors.protein}
                    helperText={errors.protein}
                    fullWidth
                    // inputProps={{ min: 0, step: 0.01 }}
                  />

                  <TextField
                    label={getNutritionalLabel(t('common.Fat'), formData.sizeFormat)}
                    type='number'
                    value={formData.fat}
                    onChange={e => handleNutritionalInputChange('fat', e.target.value)}
                    error={!!errors.fat}
                    helperText={errors.fat}
                    fullWidth
                    // inputProps={{ min: 0, step: 0.01 }}
                  />

                  <TextField
                    label={getNutritionalLabel(t('common.Carbohydrates'), formData.sizeFormat)}
                    type='number'
                    value={formData.carbohydrates}
                    onChange={e => handleNutritionalInputChange('carbohydrates', e.target.value)}
                    error={!!errors.carbohydrates}
                    helperText={errors.carbohydrates}
                    fullWidth
                    // inputProps={{ min: 0, step: 0.01 }}
                  />
                </Box>

                {/* Fifth Block: Salt, Sugar, Fiber */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 1.5 }}>
                  <TextField
                    label={getNutritionalLabel(t('common.Salt'), formData.sizeFormat)}
                    type='number'
                    value={formData.salt}
                    onChange={e => handleNutritionalInputChange('salt', e.target.value)}
                    error={!!errors.salt}
                    helperText={errors.salt}
                    fullWidth
                    // inputProps={{ min: 0, step: 0.01 }}
                  />

                  <TextField
                    label={getNutritionalLabel(t('common.Sugar'), formData.sizeFormat)}
                    type='number'
                    value={formData.sugar}
                    onChange={e => handleNutritionalInputChange('sugar', e.target.value)}
                    error={!!errors.sugar}
                    helperText={errors.sugar}
                    fullWidth
                    // inputProps={{ min: 0, step: 0.01 }}
                  />

                  <TextField
                    label={getNutritionalLabel(t('common.Fiber'), formData.sizeFormat)}
                    type='number'
                    value={formData.fiber}
                    onChange={e => handleNutritionalInputChange('fiber', e.target.value)}
                    error={!!errors.fiber}
                    helperText={errors.fiber}
                    fullWidth
                    // inputProps={{ min: 0, step: 0.01 }}
                  />
                </Box>

                {/* Sixth Block: Images */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 1.5 }}>
                  <TextField
                    label={t('Products.Image_URL')}
                    value={formData.image}
                    onChange={e => handleInputChange('image', e.target.value)}
                    error={!!errors.image}
                    helperText={errors.image}
                    fullWidth
                    inputProps={{ maxLength: 500 }}
                  />

                  <TextField
                    label={t('Products.Thumbnail_URL')}
                    value={formData.thumbnail}
                    onChange={e => handleInputChange('thumbnail', e.target.value)}
                    error={!!errors.thumbnail}
                    helperText={errors.thumbnail}
                    fullWidth
                    inputProps={{ maxLength: 500 }}
                  />
                </Box>

                {/* Seventh Block: Additional fields */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 1.5 }}>
                  <Autocomplete
                    multiple
                    disableCloseOnSelect
                    options={vitaminsList}
                    getOptionLabel={option => option.label}
                    value={vitaminsList.filter(vitamin =>
                      formData.vitamins?.includes(vitamin.value)
                    )}
                    onChange={(_, newValue) => {
                      const selectedVitamins = newValue.map(item => item.value);
                      handleInputChange('vitamins', selectedVitamins);
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t('common.Vitamins')}
                        error={!!errors.vitamins}
                        helperText={errors.vitamins}
                      />
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip label={option.label} {...getTagProps({ index })} size='small' />
                      ))
                    }
                  />

                  <Autocomplete
                    multiple
                    disableCloseOnSelect
                    options={mineralsList}
                    getOptionLabel={option => option.label}
                    value={mineralsList.filter(mineral =>
                      formData.minerals?.includes(mineral.value)
                    )}
                    onChange={(_, newValue) => {
                      const selectedMinerals = newValue.map(item => item.value);
                      handleInputChange('minerals', selectedMinerals);
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t('common.Minerals')}
                        error={!!errors.minerals}
                        helperText={errors.minerals}
                      />
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip label={option.label} {...getTagProps({ index })} size='small' />
                      ))
                    }
                  />
                </Box>

                {/* Eighth Block: Allergens and Storage */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 1.5 }}>
                  <Autocomplete
                    multiple
                    disableCloseOnSelect
                    options={allergensList}
                    getOptionLabel={option => option.label}
                    value={allergensList.filter(allergen =>
                      formData.allergens?.includes(allergen.value)
                    )}
                    onChange={(_, newValue) => {
                      const selectedAllergens = newValue.map(item => item.value);
                      handleInputChange('allergens', selectedAllergens);
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t('common.Allergens')}
                        error={!!errors.allergens}
                        helperText={errors.allergens}
                      />
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip label={option.label} {...getTagProps({ index })} size='small' />
                      ))
                    }
                  />

                  <TextField
                    label={t('common.StorageConditions')}
                    value={formData.storageConditions}
                    onChange={e => handleInputChange('storageConditions', e.target.value)}
                    error={!!errors.storageConditions}
                    helperText={errors.storageConditions}
                    fullWidth
                    inputProps={{ maxLength: PRODUCT_STRING_MAX_LENGTH }}
                  />
                </Box>
                <DialogActions>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                    }}
                  >
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                      <Typography variant='body2' color='textSecondary'>
                        * - required
                      </Typography>
                      <Typography variant='body2' color='textSecondary'>
                        {getFormatDisplayText(formData.sizeFormat)}
                      </Typography>
                    </Box>
                    {product?.productLink && (
                      <a href={product?.productLink} target='_blank' rel='noopener noreferrer'>
                        Product Link
                      </a>
                    )}
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button onClick={handleCancel}>{t('common.Cancel', 'Cancel')}</Button>
                      <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={!isFormValid()}
                      >
                        {mode === 'add' ? t('common.Add', 'Add') : t('common.Update', 'Update')}{' '}
                        {t('common.Product', 'Product')}
                      </Button>
                    </Box>
                  </Box>
                </DialogActions>
              </form>
            </Box>

            {/* Right side - Right block content */}
            {isRightBlockVisible && renderRightBlock && (
              <Box
                sx={{
                  width: '600px',
                  minWidth: '600px',
                  height: '100%',
                  minHeight: '500px',
                  borderLeft: '1px solid #e0e0e0',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  justifyContent: 'stretch',
                  overflow: 'hidden',
                  position: 'relative',
                  '& > *': {
                    width: '100%',
                    height: '100%',
                    margin: 0,
                    padding: 0,
                  },
                  '& img': {
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    margin: 0,
                    padding: 0,
                    transform: `scale(${imageZoom})`,
                    transition: 'transform 0.3s ease',
                  },
                }}
              >
                {renderRightBlock}

                {/* Zoom Controls */}
                {rightBlockType === 'image' && formData.image && (
                  <Zoom
                    zoom={imageZoom}
                    onZoomIn={handleZoomIn}
                    onZoomOut={handleZoomOut}
                    onZoomReset={handleZoomReset}
                  />
                )}
              </Box>
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductFormModal;
