import React, { useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import StoreIcon from '@mui/icons-material/Store';
import ProductIcon from '@mui/icons-material/Inventory';
import { useTranslation } from 'react-i18next';

import { EProductsTypes, ESeller, IProduct, IProductCopy } from '~/types/IProduct';
import { ESizeFormat } from '~/types/ISizes';
import { AppDispatch, IReduxStore } from '~/store/store';
import { validateSizeFormatConsistency } from '~/utils/sizeFormatValidation';
import { selectAllProducts, updateProductAction } from '~/store/products';
import {
  EGenericProductsTypes,
  EGenericSeller,
  IGenericProduct,
  EAllergen,
} from '~/types';
import { getSellerDisplayName } from '~/utils/sellers';
import { ProductEditModal } from '~/components/modals';
import { GENERIC_PRODUCT_IMAGES_BUCKET } from '~/constants/config';
import { resolveDisplayImageUrl } from '~/hooks/useResolvedImageUrl';
import { toStoredImagePath } from '~/utils/imageUtils';
import { ALLERGENS, MINERALS, VITAMINS } from '~/constants/elements';
import { asNutrientAmounts } from '~/utils/nutrientAmounts';
import { NutrientAmountSelector } from './NutrientAmountSelector';
import { MercadonaProductEditModal } from '../MercadonaProductEdit';
import ProductSelectionModal from '../ProductSelection/ProductSelectionModal';
import './genericProductForm.scss';
import {
  FormErrors,
  GenericProductFormProps,
  IGenericMatchingProductWithDetails,
  ProductFormData,
} from './types';
import ImageUpload from '~/components/ui/ImageUpload/ImageUpload';
import { updateGenericProductAction } from '~/store/genericProducts';
import { useGenericProductId } from '~/hooks/useGenericProductId';

export interface IGenericMatchingProduct {
  seller: ESeller | EGenericSeller; // Allow both seller types
  id: string;
}

export const GenericProductForm: React.FC<GenericProductFormProps> = ({
  product,
  onSubmit,
  onCancel,
  submitButtonText,
  cancelButtonText,
  readOnlyMatchingProducts = false, // Default to false for backward compatibility
  hideButtons = false, // New prop to hide form buttons
}) => {
  const { t } = useTranslation();
  const vitaminOptions = VITAMINS(t);
  const mineralOptions = MINERALS(t);
  const allergenOptions = ALLERGENS(t);
  const labelsFor = (options: { value: string; label: string }[], selected: string[]) =>
    selected
      .map(value => options.find(option => option.value === value)?.label || value)
      .join(', ');
  const dispatch = useDispatch<AppDispatch>();

  // Get all available products for matching
  const productsState = useSelector((state: IReduxStore) => state.products);
  const allProducts = useSelector(selectAllProducts);

  const generateProductId = useGenericProductId();
  const productId = product?.id || generateProductId;

  const getInitialFormData = (product?: IGenericProduct): ProductFormData => ({
    id: productId,
    name: product?.name || '',
    description: product?.description || '',
    nameEn: product?.nameEn || '',
    descriptionEn: product?.descriptionEn || '',
    sizeFormat: (product?.sizeFormat as ESizeFormat) || ESizeFormat.G,
    weightPerUnit: product?.weightPerUnit,
    weightPer100ml: product?.weightPer100ml,
    matchingProducts: product?.matchingProducts || [],
    image: product?.image || '',
    thumbnail: product?.thumbnail || product?.image || '',
    calories: product?.calories,
    protein: product?.protein,
    fat: product?.fat,
    carbohydrates: product?.carbohydrates,
    salt: product?.salt,
    sugar: product?.sugar,
    fiber: product?.fiber,
    saturatedFat: product?.saturatedFat,
    monounsaturatedFat: product?.monounsaturatedFat,
    polyunsaturatedFat: product?.polyunsaturatedFat,
    cholesterol: product?.cholesterol,
    water: product?.water,
    vitamins: asNutrientAmounts(product?.vitamins),
    minerals: asNutrientAmounts(product?.minerals),
    nutriScore: product?.nutriScore ?? null,
    totalDissolvedSolids: product?.totalDissolvedSolids,
    allergens: product?.allergens ?? null,
    storageConditions: product?.storageConditions ?? null,
    rate: product?.rate ?? null,
  });

  const [formData, setFormData] = useState<ProductFormData>(getInitialFormData(product));
  const [imageUrl, setImageUrl] = useState(product?.image || '');
  const [imageUrlInput, setImageUrlInput] = useState(product?.image || '');

  const [errors, setErrors] = useState<FormErrors>({});
  const [isProductSelectionModalOpen, setIsProductSelectionModalOpen] = useState(false);
  const [editingMatchingProductId, setEditingMatchingProductId] = useState<string | null>(null);
  const [editingMatchingProductSeller, setEditingMatchingProductSeller] = useState<ESeller | null>(
    null
  );

  useEffect(() => {
    setFormData(getInitialFormData(product));
  }, [product]);

  // Keep local image state in sync with Redux product updates (e.g., after saving)
  useEffect(() => {
    if (!product) {
      return;
    }

    const newImage = product.image || '';
    setImageUrl(newImage);
    resolveDisplayImageUrl(newImage)
      .then(url => setImageUrlInput(url || newImage))
      .catch(() => setImageUrlInput(newImage));
  }, [product?.image]);

  const handleInputChange = (
    field: keyof ProductFormData,
    value: string | ESizeFormat | IGenericMatchingProductWithDetails[]
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  // Validate size format consistency
  const validateSizeFormatConsistencyForm = (): boolean => {
    if (formData.matchingProducts.length === 0) {
      return true; // No products to validate
    }

    const matchingProducts = formData.matchingProducts
      .map(matchingProduct => {
        return allProducts.find(
          p => String(p.id) === String(matchingProduct.id) && p.seller === matchingProduct.seller
        );
      })
      .filter(Boolean) as IProduct[];
    return validateSizeFormatConsistency(formData.sizeFormat, matchingProducts);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = t('common.Name') + ' ' + t('common.Required', 'is required');
    }

    if (!formData.matchingProducts.length) {
      newErrors.matchingProducts = 'Minimum 1 matching product is required';
    }

    // Validate size format consistency
    if (!validateSizeFormatConsistencyForm()) {
      newErrors.matchingProducts = newErrors.matchingProducts
        ? `${newErrors.matchingProducts} `
        : '' +
          t(
            'GenericProducts.SizeFormatMismatch',
            'All matching products must have the same size format (ml, g, or ud) as the general product'
          );
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onSubmit({
      ...formData,
      image: toStoredImagePath(formData.image),
      thumbnail: toStoredImagePath(formData.thumbnail || formData.image),
    });
  };

  const handleOpenProductSelectionModal = () => {
    setIsProductSelectionModalOpen(true);
  };

  const handleCloseProductSelectionModal = () => {
    setIsProductSelectionModalOpen(false);
  };

  const handleProductSelect = (selectedProducts: IProductCopy | IProductCopy[]) => {
    // Handle both single and multiple selection
    const productsToAdd = Array.isArray(selectedProducts) ? selectedProducts : [selectedProducts];

    for (const { seller, productId } of productsToAdd) {
      const products = productsState[seller]?.[EGenericProductsTypes.PRODUCT];
      const product = products?.find((p: IProduct) => p.id === productId);
      if (product) {
        // Check if product is already selected
        const isGenericProduct = product.seller === EGenericSeller.GENERIC_PRODUCTS;
        const isAlreadySelected = formData.matchingProducts.some(
          mp =>
            mp.id === product.id &&
            (isGenericProduct
              ? mp.seller === EGenericSeller.GENERIC_PRODUCTS
              : mp.seller === seller)
        );

        if (!isAlreadySelected) {
          const newMatchingProduct: IGenericMatchingProductWithDetails = {
            seller: isGenericProduct ? EGenericSeller.GENERIC_PRODUCTS : seller, // seller is already ESeller type
            id: product.id,
            quantity: 1,
            size: product.size || 1,
            sizeFormat: product.sizeFormat || undefined,
          };

          setFormData(prev => ({
            ...prev,
            matchingProducts: [...prev.matchingProducts, newMatchingProduct],
          }));
        }
      }
    }

    // Clear any previous errors if at least one product was added successfully
    const addedProducts = productsToAdd.filter(({ seller, productId }) => {
      const product = productsState[seller]?.[EProductsTypes.PRODUCT].find(p => p.id === productId);
      return (
        product &&
        !formData.matchingProducts.some(mp => mp.id === product.id && mp.seller === product.seller)
      );
    });

    if (addedProducts.length > 0) {
      setErrors(prev => ({
        ...prev,
        matchingProducts: undefined,
      }));
    }

    setIsProductSelectionModalOpen(false);
  };

  const handleRemoveMatchingProduct = (productId: string, seller: ESeller | EGenericSeller) => {
    setFormData(prev => ({
      ...prev,
      matchingProducts: prev.matchingProducts.filter(
        mp => !(mp.id === productId && mp.seller === seller)
      ),
    }));
  };

  const getProductDetails = (matchingProduct: IGenericMatchingProductWithDetails) => {
    const product = allProducts.find(
      p => String(p.id) === String(matchingProduct.id) && p.seller === matchingProduct.seller
    );
    return product;
  };

  const getSellerIcon = (seller: ESeller | EGenericSeller) => {
    switch (seller) {
      case ESeller.MERCADONA:
        return <ShoppingCartIcon />;
      case ESeller.CARREFOUR:
        return <ShoppingCartIcon />;
      case ESeller.ANOTHER_SELLER:
        return <StoreIcon />;
      case EGenericSeller.GENERIC_PRODUCTS:
        return <StoreIcon />; // Add icon for generic products
      default:
        return <StoreIcon />;
    }
  };

  // const handleInputChange = (field: keyof DishFormData, value: any) => {
  //   setFormData(prev => ({
  //     ...prev,
  //     [field]: value,
  //   }));
  // };

  const handleImageUrlChange = (url: string) => {
    setImageUrlInput(url);
    setImageUrl(url);
    setFormData(prev => ({ ...prev, image: url, thumbnail: url || prev.thumbnail }));
  };

  const handleImageUploaded = async (imageUrl: string = '') => {
    const storedPath = toStoredImagePath(imageUrl);
    setImageUrl(storedPath);
    setFormData(prev => ({
      ...prev,
      image: storedPath,
      thumbnail: storedPath || prev.thumbnail,
    }));

    try {
      const displayUrl = await resolveDisplayImageUrl(storedPath);
      setImageUrlInput(displayUrl || storedPath);
    } catch {
      setImageUrlInput(storedPath);
    }

    // If we're in edit mode and have a product ID, persist via Redux saga so state updates immediately
    if (product?.id) {
      try {
        dispatch(
          updateGenericProductAction({
            productId,
            updates: {
              name: product.name,
              image: storedPath,
              thumbnail: storedPath,
            },
          })
        );
      } catch (error) {
        console.error(
          `Failed to update image URL (generic product name: ${product?.name}) in Server database:`,
          error
        );
      }
    }
  };

  // --- Nutrition handlers ---
  const parseNullableNumber = (value: string): number | null => {
    const trimmed = value.trim();
    if (trimmed === '') return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  };

  const handleNumberChange = (field: keyof ProductFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = parseNullableNumber(e.target.value);
      setFormData(prev => ({ ...prev, [field]: next }));
    };

  const handleVitaminsChange = (value: ProductFormData['vitamins']) => {
    setFormData(prev => ({ ...prev, vitamins: value }));
  };

  const handleMineralsChange = (value: ProductFormData['minerals']) => {
    setFormData(prev => ({ ...prev, minerals: value }));
  };

  const handleAllergensChange = (event: any) => {
    const value = event.target.value as EAllergen[];
    setFormData(prev => ({ ...prev, allergens: value.length ? value : null }));
  };

  const parseNullableString = (value: string): string | null => {
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  };

  const handleNullableStringChange = (field: keyof ProductFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = parseNullableString(e.target.value);
      setFormData(prev => ({ ...prev, [field]: next }));
    };

  // Group matching products by seller
  const groupedMatchingProducts = formData.matchingProducts.reduce(
    (groups, product) => {
      const seller = product.seller;
      if (!groups[seller]) {
        groups[seller] = [];
      }
      groups[seller].push(product);
      return groups;
    },
    {} as Record<ESeller | EGenericSeller, IGenericMatchingProductWithDetails[]>
  );

  const handleCloseEditMatchingProductModal = () => {
    setEditingMatchingProductId(null);
    setEditingMatchingProductSeller(null);
  };

  const handleEditMatchingProductModalSubmit = (formData: any, seller: ESeller) => {
    if (editingMatchingProductSeller && editingMatchingProductId) {
      dispatch(
        updateProductAction({
          seller,
          product: { ...formData, id: editingMatchingProductId },
        }) as any
      );
      handleCloseEditMatchingProductModal();
    }
  };

  const onMatchingProductClick = (seller: string, id: string) => {
    if (seller && id) {
      setEditingMatchingProductId(id);
      setEditingMatchingProductSeller(seller as ESeller);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} id='generic-product-form'>
        <Box className='form-content'>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <TextField
                label={'Nombre (Español)'}
                value={formData.name}
                onChange={e => handleInputChange('name', e.target.value)}
                fullWidth
                error={!!errors.name}
                helperText={errors.name}
                autoFocus
                required
                margin='normal'
              />
              <TextField
                label={'Descripción (Español)'}
                value={formData.description}
                onChange={e => handleInputChange('description', e.target.value)}
                fullWidth
                multiline
                rows={3}
                margin='normal'
              />
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <TextField
                label={'Name (English)'}
                value={formData.nameEn}
                onChange={e => handleInputChange('nameEn', e.target.value)}
                fullWidth
                error={!!errors.nameEn}
                helperText={errors.nameEn}
                autoFocus
                required
                margin='normal'
              />
              <TextField
                label={'Description (English)'}
                value={formData.descriptionEn}
                onChange={e => handleInputChange('descriptionEn', e.target.value)}
                fullWidth
                multiline
                rows={3}
                margin='normal'
              />
            </Box>
          </Box>

          <FormControl fullWidth margin='normal' required>
            <InputLabel>{t('GenericProducts.SizeFormat', 'Size Format')}</InputLabel>
            <Select
              value={formData.sizeFormat}
              onChange={e => handleInputChange('sizeFormat', e.target.value as ESizeFormat)}
              label={t('GenericProducts.SizeFormat', 'Size Format')}
              error={!!errors.sizeFormat}
            >
              <MenuItem value={ESizeFormat.ML}>
                {t('GenericProducts.Milliliters', 'Milliliters (ml)')}
              </MenuItem>
              <MenuItem value={ESizeFormat.G}>{t('GenericProducts.Grams', 'Grams (g)')}</MenuItem>
              <MenuItem value={ESizeFormat.UD}>{t('GenericProducts.Units', 'Units (ud)')}</MenuItem>
            </Select>
          </FormControl>

          {formData.sizeFormat === ESizeFormat.UD && (
            <TextField
              label={t('GenericProducts.WeightPerUnit', 'Weight of 1 unit (g)')}
              type='number'
              value={formData.weightPerUnit ?? ''}
              onChange={handleNumberChange('weightPerUnit')}
              fullWidth
              margin='normal'
              helperText={t(
                'GenericProducts.WeightPerUnitHelp',
                'Weight of one unit, in grams'
              )}
              inputProps={{ min: 0, step: 'any' }}
            />
          )}

          {formData.sizeFormat === ESizeFormat.ML && (
            <TextField
              label={t('GenericProducts.WeightPer100ml', 'Weight of 100ml (g)')}
              type='number'
              value={formData.weightPer100ml ?? ''}
              onChange={handleNumberChange('weightPer100ml')}
              fullWidth
              margin='normal'
              helperText={t(
                'GenericProducts.WeightPer100mlHelp',
                'Weight of 100ml, in grams'
              )}
              inputProps={{ min: 0, step: 'any' }}
            />
          )}

          <Box mb={2}>
            <Typography variant='subtitle1' gutterBottom>
              {t('GenericProducts.Image', 'Product Image')}
            </Typography>
            <TextField
              fullWidth
              label={t('Dishes.ImageUrl', 'Image URL')}
              value={imageUrlInput}
              onChange={e => handleImageUrlChange(e.target.value)}
              placeholder='https://example.com/image.jpg'
              sx={{ mb: 2 }}
              helperText='Enter an image URL or upload an image below'
            />
            <ImageUpload
              onImageUploaded={handleImageUploaded}
              onImageDeleted={() => handleImageUrlChange('')}
              currentImageUrl={imageUrl}
              id={productId} // TODO check Pass the productId prop instead of undefined
              bucket={GENERIC_PRODUCT_IMAGES_BUCKET}
              imageTypeLabel='Product Image'
              // onProcessedImageChange={onProcessedImageChange} // Add this prop
            />
          </Box>

          {/* Nutrition section */}
          <Box sx={{ mt: 2 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 1,
              }}
            >
              <Typography variant='h6' gutterBottom sx={{ mb: 0 }}>
                {t('GenericProducts.NutritionPer', 'Nutrition (per 100g)')}
              </Typography>

              {formData.matchingProducts.length > 0 && (
                <Button
                  size='small'
                  variant='outlined'
                  onClick={() => {
                    // Prefer the first matching product with available details in allProducts
                    const source = formData.matchingProducts
                      .map(mp =>
                        allProducts.find(
                          p => String(p.id) === String(mp.id) && p.seller === mp.seller
                        )
                      )
                      .find(Boolean);

                    if (!source) return;

                    setFormData(prev => ({
                      ...prev,
                      calories: source.calories ?? null,
                      protein: source.protein ?? null,
                      fat: source.fat ?? null,
                      carbohydrates: source.carbohydrates ?? null,
                      salt: source.salt ?? null,
                      sugar: source.sugar ?? null,
                      fiber: source.fiber ?? null,
                      saturatedFat: (source as any).saturatedFat ?? null,
                      monounsaturatedFat: (source as any).monounsaturatedFat ?? null,
                      polyunsaturatedFat: (source as any).polyunsaturatedFat ?? null,
                      cholesterol: source.cholesterol ?? null,
                      water: (source as any).water ?? null,
                      minerals:
                        source.sodium != null
                          ? { ...(prev.minerals || {}), sodium: source.sodium }
                          : prev.minerals,
                      allergens: (source as any).allergens ?? null,
                      nutriScore: (source as any).nutriScore ?? null,
                      totalDissolvedSolids: (source as any).totalDissolvedSolids ?? null,
                      storageConditions: (source as any).storageConditions ?? null,
                    }));
                  }}
                >
                  {t(
                    'GenericProducts.FillNutritionFromMatching',
                    'Fill Nutrition from matching product'
                  )}
                </Button>
              )}
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
              <TextField
                label={t('Nutrition.Calories', 'Calories (kcal)')}
                type='number'
                value={formData.calories ?? ''}
                onChange={handleNumberChange('calories')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.Protein', 'Protein (g)')}
                type='number'
                value={formData.protein ?? ''}
                onChange={handleNumberChange('protein')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.Carbohydrates', 'Carbohydrates (g)')}
                type='number'
                value={formData.carbohydrates ?? ''}
                onChange={handleNumberChange('carbohydrates')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.Fat', 'Fat (g)')}
                type='number'
                value={formData.fat ?? ''}
                onChange={handleNumberChange('fat')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.SaturatedFat', 'Saturated fat (g)')}
                type='number'
                value={formData.saturatedFat ?? ''}
                onChange={handleNumberChange('saturatedFat')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.MonounsaturatedFat', 'Monounsaturated fat (g)')}
                type='number'
                value={formData.monounsaturatedFat ?? ''}
                onChange={handleNumberChange('monounsaturatedFat')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.PolyunsaturatedFat', 'Polyunsaturated fat (g)')}
                type='number'
                value={formData.polyunsaturatedFat ?? ''}
                onChange={handleNumberChange('polyunsaturatedFat')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.Salt', 'Salt (g)')}
                type='number'
                value={formData.salt ?? ''}
                onChange={handleNumberChange('salt')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.Sugar', 'Sugar (g)')}
                type='number'
                value={formData.sugar ?? ''}
                onChange={handleNumberChange('sugar')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.Cholesterol', 'Cholesterol (mg)')}
                type='number'
                value={formData.cholesterol ?? ''}
                onChange={handleNumberChange('cholesterol')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.Fiber', 'Fiber (g)')}
                type='number'
                value={formData.fiber ?? ''}
                onChange={handleNumberChange('fiber')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('Nutrition.Water', 'Water (g)')}
                type='number'
                value={formData.water ?? ''}
                onChange={handleNumberChange('water')}
                inputProps={{ min: 0, step: 'any' }}
              />
            </Box>

            {/* Vitamins and Minerals with mg per 100g */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 2 }}>
              <NutrientAmountSelector
                label={t('Nutrition.VitaminsMg', 'Vitamins (mg / 100g)')}
                addLabel={t('Nutrition.AddVitamin', 'Add vitamin')}
                amountLabel={t('Nutrition.AmountMg', 'mg / 100g')}
                options={vitaminOptions}
                value={formData.vitamins ?? null}
                onChange={handleVitaminsChange}
              />
              <NutrientAmountSelector
                label={t('Nutrition.MineralsMg', 'Minerals (mg / 100g)')}
                addLabel={t('Nutrition.AddMineral', 'Add mineral')}
                amountLabel={t('Nutrition.AmountMg', 'mg / 100g')}
                options={mineralOptions}
                value={formData.minerals ?? null}
                onChange={handleMineralsChange}
              />
            </Box>

            {/* Allergens */}
            <Box sx={{ mt: 2 }}>
              <FormControl fullWidth>
                <InputLabel>{t('Nutrition.Allergens', 'Allergens')}</InputLabel>
                <Select
                  multiple
                  value={(formData.allergens ?? []) as EAllergen[]}
                  onChange={handleAllergensChange}
                  label={t('Nutrition.Allergens', 'Allergens')}
                  renderValue={selected => labelsFor(allergenOptions, selected as string[])}
                >
                  {allergenOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mt: 2 }}>
              <TextField
                select
                label={t('Nutrition.NutriScore', 'Nutri-Score')}
                value={formData.nutriScore ?? ''}
                onChange={e =>
                  setFormData(prev => ({
                    ...prev,
                    nutriScore: e.target.value || null,
                  }))
                }
                fullWidth
              >
                <MenuItem value=''>{t('common.None', 'None')}</MenuItem>
                {['A', 'B', 'C', 'D', 'E'].map(score => (
                  <MenuItem key={score} value={score}>
                    {score}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label={t('Nutrition.TotalDissolvedSolids', 'Total dissolved solids')}
                type='number'
                value={formData.totalDissolvedSolids ?? ''}
                onChange={handleNumberChange('totalDissolvedSolids')}
                inputProps={{ min: 0, step: 'any' }}
              />
              <TextField
                label={t('GenericProducts.Rate', 'Rate')}
                type='number'
                value={formData.rate ?? ''}
                onChange={handleNumberChange('rate')}
                inputProps={{ min: 0, max: 5, step: 'any' }}
              />
            </Box>

            {/* Storage conditions */}
            <Box sx={{ mt: 2 }}>
              <TextField
                label={t('GenericProducts.StorageConditions', 'Storage conditions')}
                value={formData.storageConditions ?? ''}
                onChange={handleNullableStringChange('storageConditions')}
                fullWidth
              />
            </Box>
          </Box>

          {/* Size Format Validation Alert */}
          {errors.matchingProducts && (
            <Alert severity='error' sx={{ mt: 2 }}>
              {errors.matchingProducts}
            </Alert>
          )}

          {/* Matching Products Section */}
          <Box sx={{ mt: 3 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Typography variant='h6'>
                {t('GenericProducts.MatchingProducts', 'Matching Products')}
              </Typography>
              {!readOnlyMatchingProducts && (
                <Button
                  variant='outlined'
                  startIcon={<AddIcon />}
                  onClick={handleOpenProductSelectionModal}
                  size='small'
                >
                  {t('GenericProducts.AddMatchingProduct', 'Add Matching Product')}
                </Button>
              )}
            </Box>

            {/* Selected Matching Products */}
            {formData.matchingProducts.length > 0 ? (
              <Box sx={{ width: '100%' }}>
                {Object.entries(groupedMatchingProducts).map(([seller, products]) => (
                  <Card key={seller} className='product-card' sx={{ mb: 2, width: '100%' }}>
                    <CardContent sx={{ p: 0 }}>
                      {/* Seller Header */}
                      <Box className='seller-header'>
                        {getSellerIcon(seller as ESeller | EGenericSeller)}
                        <Typography variant='subtitle1' fontWeight='bold'>
                          {getSellerDisplayName(seller as ESeller | EGenericSeller)}
                        </Typography>
                      </Box>

                      {/* Products List - Compact Line Format */}
                      <Box className='product-details'>
                        {products.map(matchingProduct => {
                          const productDetails = getProductDetails(matchingProduct);
                          if (!productDetails) return null;

                          return (
                            <Box
                              key={`${matchingProduct.seller}-${matchingProduct.id}`}
                              sx={{ mb: 1 }}
                            >
                              {/* Compact Product Row */}
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                  p: 1,
                                }}
                              >
                                {/* Product Info (similar to ProductLabel) */}
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    flex: 1,
                                    gap: 1,
                                  }}
                                >
                                  {productDetails.thumbnail || productDetails.image ? (
                                    <Avatar
                                      src={productDetails.thumbnail || productDetails.image || ''}
                                      alt={productDetails.name}
                                      sx={{ width: 32, height: 32, cursor: 'pointer' }}
                                      variant='rounded'
                                      onClick={() =>
                                        onMatchingProductClick(seller, matchingProduct.id)
                                      }
                                    />
                                  ) : (
                                    <ProductIcon
                                      sx={{
                                        width: 32,
                                        height: 32,
                                        color: 'text.secondary',
                                        cursor: 'pointer',
                                      }}
                                      onClick={() =>
                                        onMatchingProductClick(seller, matchingProduct.id)
                                      }
                                    />
                                  )}

                                  <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography
                                      variant='body2'
                                      sx={{ fontWeight: 500, mb: 0.5, cursor: 'pointer' }}
                                      onClick={() =>
                                        onMatchingProductClick(seller, matchingProduct.id)
                                      }
                                    >
                                      {productDetails.name}
                                    </Typography>
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        gap: 0.5,
                                        flexWrap: 'wrap',
                                      }}
                                    >
                                      {productDetails.price && (
                                        <Chip
                                          label={`€${productDetails.price.toFixed(2)}`}
                                          size='small'
                                          color='primary'
                                          variant='outlined'
                                        />
                                      )}
                                      {productDetails.brand && (
                                        <Chip
                                          label={productDetails.brand}
                                          size='small'
                                          variant='outlined'
                                        />
                                      )}
                                      {productDetails.packaging && (
                                        <Chip
                                          label={productDetails.packaging}
                                          size='small'
                                          variant='outlined'
                                        />
                                      )}
                                      {productDetails.size && productDetails.sizeFormat && (
                                        <Chip
                                          label={`${productDetails.size}${productDetails.sizeFormat.toUpperCase()}`}
                                          size='small'
                                          variant='outlined'
                                        />
                                      )}
                                      {productDetails.calories != null && (
                                        <Chip
                                          label={`${productDetails.calories} kcal`}
                                          size='small'
                                          variant='outlined'
                                        />
                                      )}
                                      {productDetails.protein != null && (
                                        <Chip
                                          label={`P:${productDetails.protein}g`}
                                          size='small'
                                          variant='outlined'
                                        />
                                      )}
                                      {productDetails.fat != null && (
                                        <Chip
                                          label={`F:${productDetails.fat}g`}
                                          size='small'
                                          variant='outlined'
                                        />
                                      )}
                                      {productDetails.carbohydrates != null && (
                                        <Chip
                                          label={`C:${productDetails.carbohydrates}g`}
                                          size='small'
                                          variant='outlined'
                                        />
                                      )}
                                      {matchingProduct.quantity && matchingProduct.quantity > 1 && (
                                        <Chip
                                          label={`Qty: ${matchingProduct.quantity}`}
                                          size='small'
                                          variant='outlined'
                                          color='secondary'
                                        />
                                      )}
                                    </Box>
                                  </Box>
                                </Box>

                                {/* Actions - Only show remove button if not read-only */}
                                {!readOnlyMatchingProducts && (
                                  <IconButton
                                    size='small'
                                    color='error'
                                    onClick={() =>
                                      handleRemoveMatchingProduct(
                                        matchingProduct.id,
                                        matchingProduct.seller
                                      )
                                    }
                                    sx={{ minWidth: 'auto', p: 0.5 }}
                                  >
                                    <DeleteIcon fontSize='small' />
                                  </IconButton>
                                )}
                              </Box>

                              {products.indexOf(matchingProduct) < products.length - 1 && (
                                <Divider sx={{ mx: 1 }} />
                              )}
                            </Box>
                          );
                        })}
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            ) : (
              <Typography
                variant='body2'
                color='text.secondary'
                sx={{ fontStyle: 'italic', textAlign: 'center', py: 4 }}
              >
                {t('GenericProducts.NoMatchingProducts', 'No matching products selected')}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Only render buttons if hideButtons is false */}
        {!hideButtons && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2 }}>
            <Button onClick={onCancel} color='secondary'>
              {cancelButtonText || t('common.Cancel', 'Cancel')}
            </Button>
            <Button
              type='submit'
              variant='contained'
              color='primary'
              disabled={!!errors.matchingProducts}
            >
              {submitButtonText || t('common.Save', 'Save')}
            </Button>
          </Box>
        )}
      </form>

      {/* Product Selection Modal */}
      <ProductSelectionModal
        open={isProductSelectionModalOpen}
        onClose={handleCloseProductSelectionModal}
        onProductSelect={handleProductSelect}
        multiple={true} // Enable multiple selection
      />

      {editingMatchingProductId &&
        editingMatchingProductSeller &&
        (editingMatchingProductSeller === ESeller.MERCADONA ? (
          <MercadonaProductEditModal
            open={!!editingMatchingProductId}
            onClose={handleCloseEditMatchingProductModal}
            productId={editingMatchingProductId}
            seller={ESeller.MERCADONA}
            onSubmit={handleEditMatchingProductModalSubmit}
          />
        ) : (
          <ProductEditModal
            open={!!(editingMatchingProductId && editingMatchingProductSeller)}
            onClose={handleCloseEditMatchingProductModal}
            productId={editingMatchingProductId}
            seller={editingMatchingProductSeller}
            onSubmit={handleEditMatchingProductModalSubmit}
          />
        ))}
    </>
  );
};
