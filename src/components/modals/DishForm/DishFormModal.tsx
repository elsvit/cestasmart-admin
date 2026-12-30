import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import {
  IDish,
  EDishType,
  IDishProduct,
  ECuisine,
  EDietaryCategory,
  EPreparationMethod,
  ECourse,
  EMealTime,
} from '~/types/IDish';
import { IProduct, ESeller, EProductsTypes, IProductCopy } from '~/types/IProduct';
import { IGenericProductCopy, EGenericSeller } from '~/types/IGenericProduct';
import { AppDispatch, IReduxStore } from '~/store/store';
import { createDishAction, updateDishAction } from '~/store/dishes';
import { useDishId } from '~/hooks/useDishId';
import { DishFormModalProps, DishFormData, SelectedProductForView } from './types';
import './dishFormModal.scss';
import { selectGenericProducts } from '~/store/genericProducts/selectors';
import { IGenericProduct } from '~/types/IGenericProduct';
import { getStandardizedProductData } from '~/utils/transform';
import { ESizeFormat } from '~/types/ISizes';
import { DISH_INITIAL_FORM_DATA } from '~/constants/forms';
import { getStandardSizeFormatName } from '~/utils/unitConversion';
import {
  getCheapestMatchingProductPricePerUnit,
  getGenericProductDataPerUnit,
  getProductDataPerUnit,
  getSelectedProductWeightGrams,
} from '~/utils/calculation';
import { DishFormView } from './components/DishFormView';
import { serverService } from '~/services/server';
import { ProductEditModal } from '../ProductEdit';
import { updateProductAction } from '~/store/products';
import { GenericProductEditModal } from '../GenericProductEdit';
import { DISH_IMAGES_BUCKET } from '~/constants/config';
import { resolveDisplayImageUrl } from '~/hooks/useResolvedImageUrl';
import { toStoredImagePath } from '~/utils/imageUtils';

export const DishFormModal: React.FC<DishFormModalProps> = ({ open, onClose, mode, dish }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  // Add selector for generic products
  const genericProducts = useSelector(selectGenericProducts);
  const productsState = useSelector((state: IReduxStore) => state.products);
  const dishesState = useSelector((state: IReduxStore) => state.dishes);

  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingProductSeller, setEditingProductSeller] = useState<ESeller | null>(null);
  const [editingGenericProductId, setEditingGenericProductId] = useState<string | null>(null);
  const [editingGenericProductSeller, setEditingGenericProductSeller] =
    useState<EGenericSeller | null>(null);

  const getProductBySellerAndId = (productId: string, seller: ESeller): IProduct | null => {
    const sellerKey = String(seller).toLowerCase() as ESeller;
    return (
      productsState[sellerKey]?.[EProductsTypes.PRODUCT]?.find(
        product => String(product.id) === String(productId)
      ) || null
    );
  };
  // Get all existing dishes for name validation
  const existingDishes = dishesState?.[EDishType.DISH] || [];

  // Initial form data that can be reused
  const initialFormData: DishFormData = {
    name: '',
    description: '',
    recipe: '',
    nameEn: '',
    descriptionEn: '',
    recipeEn: '',
    cuisine: undefined,
    course: undefined,
    preparationMethod: undefined,
    dietaryCategory: undefined,
    mealTime: undefined,
    prepTime: undefined,
    cookTime: undefined,
    minPortions: undefined,
    expirationTime: undefined,
    difficulty: undefined,
    image: '',
    thumbnail: '',
    tags: undefined,
    rating: undefined,
    isDisabled: undefined,
  };

  const [selectedProducts, setSelectedProducts] = useState<IDishProduct[]>(dish?.products || []);
  const [formData, setFormData] = useState<DishFormData>(DISH_INITIAL_FORM_DATA);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [genericProductModalOpen, setGenericProductModalOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState(dish?.image || '');
  const [thumbnailUrl, setThumbnailUrl] = useState(dish?.thumbnail || '');
  const [imageUrlInput, setImageUrlInput] = useState(dish?.image || '');
  const [processedImage, setProcessedImage] = useState<{
    imageFile: File;
    originalSize: number;
    imageSize: number;
  } | null>(null);

  const idByUseDishId = useDishId();

  const getSelectedProductsForView = (dishProducts: IDishProduct[]): SelectedProductForView[] => {
    const productsForView: SelectedProductForView[] = [];

    const getGenericProduct = (genericProductId: string): IGenericProduct | null => {
      return (
        genericProducts?.find((p: IGenericProduct) => String(p.id) === String(genericProductId)) ||
        null
      );
    };

    const getGenericMatchingSellerProducts = (genericProduct: IGenericProduct): IProduct[] => {
      return (genericProduct.matchingProducts || [])
        .map(matchingProduct =>
          matchingProduct.id && matchingProduct.seller
            ? getProductBySellerAndId(matchingProduct.id, matchingProduct.seller as ESeller)
            : null
        )
        .filter((product): product is IProduct => product != null);
    };

    dishProducts.forEach((dishProduct: IDishProduct) => {
      const { id, genericSeller, seller } = dishProduct;

      if (genericSeller) {
        const genericProduct = getGenericProduct(id);
        const matchingSellerProducts = genericProduct
          ? getGenericMatchingSellerProducts(genericProduct)
          : [];
        const nutrition = genericProduct
          ? getGenericProductDataPerUnit(genericProduct)
          : {
              unitSize: 100,
              caloriesPerUnit: undefined,
              proteinPerUnit: undefined,
              fatPerUnit: undefined,
              carbohydratesPerUnit: undefined,
            };
        const matchingImageProduct = matchingSellerProducts.find(
          product => product.thumbnail || product.image
        );
        const genericProductsSellers = genericProduct?.matchingProducts
          ? Array.from(new Set(genericProduct.matchingProducts.map(mp => mp.seller)))
          : [];

        productsForView.push({
          ...dishProduct,
          ...nutrition,
          pricePerUnit: genericProduct
            ? getCheapestMatchingProductPricePerUnit(genericProduct, matchingSellerProducts)
            : undefined,
          image:
            genericProduct?.thumbnail ||
            genericProduct?.image ||
            matchingImageProduct?.thumbnail ||
            matchingImageProduct?.image ||
            '',
          name: genericProduct?.name || '',
          allergens: genericProduct?.allergens || [],
          genericProductsSellers,
          weightPerUnit: genericProduct?.weightPerUnit,
          weightPer100ml: genericProduct?.weightPer100ml,
        } as SelectedProductForView);
        return;
      }

      const product = seller ? getProductBySellerAndId(id, seller as ESeller) : null;
      const productDataPerUnit = product
        ? getProductDataPerUnit(product)
        : {
            unitSize: 100,
            pricePerUnit: undefined,
            caloriesPerUnit: undefined,
            proteinPerUnit: undefined,
            fatPerUnit: undefined,
            carbohydratesPerUnit: undefined,
          };

      productsForView.push({
        ...dishProduct,
        ...productDataPerUnit,
        image: product ? product.thumbnail || product.image || '' : '',
        name: product ? product.name || '' : '',
        allergens: product ? product.allergens || [] : [],
        weightPerUnit:
          product?.udSizeFormat === 'g' || !product?.udSizeFormat ? product?.udSize : undefined,
      } as SelectedProductForView);
    });

    return productsForView;
  };

  // Load dish data when modal opens
  useEffect(() => {
    if (open) {
      if (dish) {
        // Load existing dish data for editing
        setFormData({
          name: dish.name || '',
          description: dish.description || '',
          recipe: dish.recipe || '',
          nameEn: dish.nameEn || '',
          descriptionEn: dish.descriptionEn || '',
          recipeEn: dish.recipeEn || '',
          cuisine: dish.cuisine || undefined,
          preparationMethod: dish.preparationMethod || undefined,
          dietaryCategory: dish.dietaryCategory || undefined,
          image: dish.image || '',
          thumbnail: dish.thumbnail || '',
          prepTime: dish.prepTime || undefined,
          cookTime: dish.cookTime || undefined,
          minPortions: dish.minPortions || undefined,
          expirationTime: dish.expirationTime || undefined,
          difficulty: dish.difficulty || undefined,
          course: dish.course || undefined,
          mealTime: dish.mealTime || undefined,
          rating: dish.rating || undefined,
          tags: dish.tags || undefined,
          isDisabled: dish.isDisabled || undefined,
        });

        const storedImage = dish.image || '';
        setImageUrl(storedImage);
        setThumbnailUrl(dish.thumbnail || '');
        resolveDisplayImageUrl(storedImage)
          .then(url => setImageUrlInput(url || storedImage))
          .catch(() => setImageUrlInput(storedImage));

        // Load existing products from the dish
        if (dish.products && dish.products.length > 0) {
          const productsForView = getSelectedProductsForView(dish.products);
          setSelectedProducts(productsForView);
        } else {
          setSelectedProducts([]);
        }
      } else {
        // Reset form for add mode using the constant
        setSelectedProducts([]);
        setFormData(DISH_INITIAL_FORM_DATA);
        setImageUrl('');
        setThumbnailUrl('');
        setImageUrlInput(''); // Reset URL input for new dish
      }
    }
  }, [open, dish, mode]); // Remove productsState and genericProducts from dependencies

  useEffect(() => {
    if (!open || !dish) {
      return;
    }

    const storedImage = dish.image || '';
    setImageUrl(storedImage);
    resolveDisplayImageUrl(storedImage)
      .then(url => setImageUrlInput(url || storedImage))
      .catch(() => setImageUrlInput(storedImage));
  }, [open, dish?.image]);

  const handleInputChange = (field: keyof DishFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddProduct = (
    product: IProduct,
    size: number,
    sizeFormat: string,
    seller: ESeller
  ) => {
    // Check if product is already selected
    const existingIndex = selectedProducts.findIndex(
      sp => sp.id === product.id && sp.seller === seller && !sp.genericSeller
    );

    if (existingIndex !== -1) {
      // Update existing product size
      const updatedProducts = [...selectedProducts];
      updatedProducts[existingIndex].size += size;
      setSelectedProducts(updatedProducts);
    } else {
      // Add new product using the product's sizeFormat or the provided one
      setSelectedProducts(prev => [
        ...prev,
        {
          id: product.id,
          seller,
          size,
          sizeFormat: (sizeFormat || product.sizeFormat || ESizeFormat.G) as ESizeFormat,
          // image: product.thumbnail || product.image || '',
          // name: product.name || '',
          // unitSize: 100,
          // allergens: product.allergens || [],
          // ...getProductDataPerUnit(product),
        },
      ]);
    }
  };

  const handleAddGenericProduct = (
    genericProduct: IGenericProduct,
    size: number,
    sizeFormat: string,
    genericSeller: EGenericSeller
  ) => {
    // Check if generic product is already selected
    const existingIndex = selectedProducts.findIndex(
      sp => sp.genericSeller === genericSeller && sp.id === genericProduct.id
    );

    if (existingIndex !== -1) {
      // Update existing product size
      const updatedProducts = [...selectedProducts];
      updatedProducts[existingIndex].size += size;
      setSelectedProducts(updatedProducts);
    } else {
      // Add new generic product
      setSelectedProducts(prev => [
        ...prev,
        {
          id: genericProduct.id,
          // genericProduct,
          size,
          sizeFormat: (sizeFormat as ESizeFormat) || genericProduct.sizeFormat || ESizeFormat.G,
          genericSeller,
        },
      ]);
    }
  };

  const handleRemoveProduct = (index: number) => {
    setSelectedProducts(selectedProducts.filter((_, i) => i !== index));
  };

  // Update the handleUpdateProductSize function to handle both size and sizeFormat
  const handleUpdateProductSize = (index: number, size: number, sizeFormat?: string) => {
    // Don't remove product for NaN values (empty input)
    if (isNaN(size)) {
      return;
    }

    // Don't allow negative values, but allow 0
    if (size < 0) {
      return;
    }

    const updatedProducts = [...selectedProducts];
    updatedProducts[index].size = size;
    if (sizeFormat) {
      updatedProducts[index].sizeFormat = sizeFormat as ESizeFormat;
    }
    setSelectedProducts(updatedProducts);
  };

  // Add validation function to check if any product has size 0
  const hasInvalidSizes = () => {
    return selectedProducts.some(sp => sp.size === 0);
  };

  // Replace the duplicate price calculation function with the centralized one
  const calculateGenericProductPricePerStandardUnit = (
    genericProduct: IGenericProduct,
    productsState: any
  ): { price: number; unit: string } => {
    if (!genericProduct.matchingProducts || genericProduct.matchingProducts.length === 0) {
      return { price: 0, unit: '' };
    }

    // Find matching products with price and size information
    const validMatchingProducts = genericProduct.matchingProducts
      .map(mp => {
        const actualProduct = productsState[mp.seller as ESeller]?.[EProductsTypes.PRODUCT]?.find(
          (p: IProduct) => p.id === mp.id
        );
        return actualProduct;
      })
      .filter(p => p && p.price && p.size && p.sizeFormat) as IProduct[];

    if (validMatchingProducts.length === 0) return { price: 0, unit: '' };

    // Calculate average price per unit using the centralized function
    let totalPricePerUnit = 0;
    let count = 0;

    validMatchingProducts.forEach(p => {
      if (p.price && p.size && p.sizeFormat) {
        const result = getStandardizedProductData({
          price: p.price,
          size: p.size,
          sizeFormat: p.sizeFormat as ESizeFormat,
        });

        totalPricePerUnit += result.pricePerStandardSize;
        count++;
      }
    });

    if (count === 0) return { price: 0, unit: '' };

    const averagePricePerUnit = totalPricePerUnit / count;

    // Determine the unit to display
    let unit = getStandardSizeFormatName(genericProduct.sizeFormat as ESizeFormat);

    return { price: averagePricePerUnit, unit };
  };

  // Update the generic product total price calculation
  const calculateGenericProductTotalPrice = (
    genericProduct: IGenericProduct,
    selectedAmount: number,
    productsState: any
  ): number => {
    const pricePerUnit = calculateGenericProductPricePerStandardUnit(genericProduct, productsState);
    if (pricePerUnit.price === 0) return 0;

    // Calculate price based on the size format
    switch ((genericProduct.sizeFormat || 'g').toLowerCase()) {
      case 'ud':
        return pricePerUnit.price * selectedAmount; // Already per 1 unitcase 'kg':
      case 'g':
      case 'l':
      case 'ml':
      case 'kg':
      default:
        return (pricePerUnit.price / 100) * selectedAmount; // Default to per 100 units
    }
  };

  const calculateTotals = () => {
    const productsToCalculate = getSelectedProductsForView(selectedProducts);
    return productsToCalculate.reduce(
      (totals, sp) => {
        const multiplier = sp.size / sp.unitSize;

        return {
          calories: totals.calories + (sp.caloriesPerUnit || 0) * multiplier,
          protein: totals.protein + (sp.proteinPerUnit || 0) * multiplier,
          fat: totals.fat + (sp.fatPerUnit || 0) * multiplier,
          carbohydrates: totals.carbohydrates + (sp.carbohydratesPerUnit || 0) * multiplier,
          totalPrice: totals.totalPrice + (sp.pricePerUnit || 0) * multiplier,
          weight:
            totals.weight +
            getSelectedProductWeightGrams({
              size: sp.size,
              sizeFormat: sp.sizeFormat,
              weightPerUnit: sp.weightPerUnit,
              weightPer100ml: sp.weightPer100ml,
            }),
        };
      },
      { calories: 0, protein: 0, fat: 0, carbohydrates: 0, totalPrice: 0, weight: 0 }
    );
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

  const handleProcessedImageChange = (
    processedImageData: {
      imageFile: File;
      originalSize: number;
      imageSize: number;
    } | null
  ) => {
    console.log('DEBUG: handleProcessedImageChange called with:', processedImageData);
    setProcessedImage(processedImageData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      return;
    }
    // Check for duplicate dish names
    const trimmedName = formData.name.trim();
    const isDuplicateName = existingDishes.some(existingDish => {
      // In edit mode, exclude the current dish from the check
      if (mode === 'edit' && dish && existingDish.id === dish.id) {
        return false;
      }
      return existingDish.name.trim() === trimmedName;
    });

    if (isDuplicateName) {
      alert(
        `A dish with the name "${trimmedName}" already exists. Please choose a different name.`
      );
      return;
    }

    if (selectedProducts.length === 0) {
      alert('At least one product is required');
      return;
    }

    if (selectedProducts.some(sp => sp.size === 0)) {
      alert('Selected product size must be greater than 0');
      return;
    }

    // If we have a processed image, upload it to Server first
    let image = formData.image || imageUrl || '';
    if (processedImage && idByUseDishId) {
      try {
        const imageFileName = `${idByUseDishId}.jpg`;
        const uploaded = await serverService.uploadImage({
          file: processedImage.imageFile,
          path: imageFileName,
          bucket: DISH_IMAGES_BUCKET,
          options: {
            upsert: true,
            cacheControl: '0', //'3600',
          },
        });
        image = toStoredImagePath(uploaded.path || uploaded.url);
        console.log('DEBUG: Image uploaded successfully:', image);

        setImageUrl(image);
        handleInputChange('image', image);
        try {
          const displayUrl = await resolveDisplayImageUrl(image);
          setImageUrlInput(displayUrl || image);
        } catch {
          setImageUrlInput(image);
        }
      } catch (error) {
        console.error('Failed to upload image:', error);
        alert('Failed to upload image. Please try again.');
        return;
      }
    } else {
      console.log('DEBUG: No image upload needed');
    }

    // Map products to IDishProduct with proper seller/genericSeller
    const products: IDishProduct[] = selectedProducts.map(sp => {
      if (sp.genericSeller) {
        return {
          genericSeller: sp.genericSeller,
          id: sp.id || '',
          size: sp.size,
          sizeFormat: sp.sizeFormat,
        };
      } else {
        return {
          seller: sp.seller,
          id: sp.id || '',
          size: sp.size,
          sizeFormat: sp.sizeFormat,
        };
      }
    });

    if (mode === 'add') {
      const newDish: IDish = {
        id: idByUseDishId,
        name: formData.name,
        recipe: formData.recipe || '',
        description: formData.description,
        nameEn: formData.nameEn,
        descriptionEn: formData.descriptionEn,
        recipeEn: formData.recipeEn,
        cuisine: formData.cuisine as ECuisine,
        dietaryCategory: formData.dietaryCategory as EDietaryCategory,
        course: formData.course as ECourse,
        mealTime: formData.mealTime as EMealTime,
        image: toStoredImagePath(image || formData.image || imageUrl || ''),
        thumbnail: toStoredImagePath(formData.thumbnail || thumbnailUrl || ''),
        products,
        prepTime: formData.prepTime || undefined,
        cookTime: formData.cookTime || undefined,
        minPortions: formData.minPortions || undefined,
        expirationTime: formData.expirationTime || undefined,
        preparationMethod: formData.preparationMethod as EPreparationMethod,
        difficulty: formData.difficulty || undefined,
        // tags: getUniqueSellers(),
        tags: [],
        rating: undefined,
        isDisabled: formData.isDisabled || undefined,
      };
      newDish && dispatch(createDishAction(newDish) as any);

      // After adding the dish, add it to the selected subcategory
      // if (selectedCategoryId && selectedSubcategoryId) {
      //   dispatch(
      //     addDishToSubcategoryAction({
      //       dishId: idByUseDishId,
      //       categoryId: selectedCategoryId,
      //       subcategoryId: selectedSubcategoryId,
      //     }) as any
      //   );
      // }
    } else if (mode === 'edit' && dish) {
      const updatedDish: IDish = {
        ...dish,
        name: formData.name,
        description: formData.description,
        recipe: formData.recipe || '',
        nameEn: formData.nameEn,
        descriptionEn: formData.descriptionEn,
        recipeEn: formData.recipeEn,
        course: formData.course as ECourse,
        cuisine: formData.cuisine as ECuisine,
        preparationMethod: formData.preparationMethod as EPreparationMethod,
        dietaryCategory: formData.dietaryCategory as EDietaryCategory,
        image: toStoredImagePath(image || formData.image || imageUrl || ''),
        thumbnail: toStoredImagePath(formData.thumbnail || thumbnailUrl || ''),
        products,
        prepTime: formData.prepTime || undefined,
        cookTime: formData.cookTime || undefined,
        minPortions: formData.minPortions || undefined,
        expirationTime: formData.expirationTime || undefined,
        difficulty: formData.difficulty || undefined,
        // tags: getUniqueSellers(),
        tags: formData.tags || undefined,
        rating: formData.rating || undefined,
        isDisabled: formData.isDisabled || undefined,
      };

      dispatch(updateDishAction(updatedDish) as any);
    }

    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  const handleOpenProductModal = () => setProductModalOpen(true);
  const handleCloseProductModal = () => setProductModalOpen(false);
  const handleOpenGenericProductModal = () => setGenericProductModalOpen(true);
  const handleCloseGenericProductModal = () => setGenericProductModalOpen(false);

  const handleProductSelect = (selectedProductsFromModal: IProductCopy | IProductCopy[]) => {
    // Handle both single and multiple selection for backward compatibility
    const products = Array.isArray(selectedProductsFromModal)
      ? selectedProductsFromModal
      : [selectedProductsFromModal];

    // For DishFormModal, we only process the first product to maintain existing behavior
    // This could be enhanced later to support multiple selection if needed
    const product = products[0];
    if (product) {
      const { seller, productId } = product;
      const foundProduct = productsState[seller]?.[EProductsTypes.PRODUCT].find(
        p => p.id === productId
      );

      if (foundProduct) {
        // Check if product is already selected (using the correct structure for DishFormModal)
        const isAlreadySelected = selectedProducts.some(
          sp => sp.id === foundProduct.id && sp.seller === foundProduct.seller && !sp.genericSeller
        );

        if (!isAlreadySelected) {
          // Use the product's sizeFormat property instead of hardcoding 'piece'
          handleAddProduct(foundProduct, 1, foundProduct.sizeFormat || 'piece', seller);
        }
      }
    }

    setProductModalOpen(false);
  };

  const handleGenericProductSelect = (
    selectedGenericProducts: IGenericProductCopy | IGenericProductCopy[]
  ) => {
    // Handle both single and multiple selection
    const products = Array.isArray(selectedGenericProducts)
      ? selectedGenericProducts
      : [selectedGenericProducts];

    // Process each selected generic product
    products.forEach(genericProduct => {
      // Find the actual generic product in the store
      const foundGenericProduct = genericProducts?.find(
        (p: IGenericProduct) => String(p.id) === String(genericProduct.productId)
      );

      if (foundGenericProduct) {
        // Check if generic product is already selected
        const isAlreadySelected = selectedProducts.some(
          sp =>
            sp.genericSeller === EGenericSeller.GENERIC_PRODUCTS &&
            String(sp.id) === String(foundGenericProduct.id)
        );

        if (!isAlreadySelected) {
          const sizeFormat = foundGenericProduct.sizeFormat || 'g';
          const defaultSize = sizeFormat.toLowerCase() === 'ud' ? 1 : 100;
          handleAddGenericProduct(
            foundGenericProduct,
            defaultSize,
            sizeFormat,
            EGenericSeller.GENERIC_PRODUCTS
          );
        }
      }
    });

    setGenericProductModalOpen(false);
  };

  const handleImageUploaded = async (imageUrl: string) => {
    const storedPath = toStoredImagePath(imageUrl);
    setImageUrl(storedPath);
    handleInputChange('image', storedPath);

    try {
      const displayUrl = await resolveDisplayImageUrl(storedPath);
      setImageUrlInput(displayUrl || storedPath);
    } catch {
      setImageUrlInput(storedPath);
    }

    // If we're in edit mode and have a dish ID, immediately update Server database
    if (mode === 'edit' && dish?.id) {
      try {
        await serverService.dishes.updateDish(dish.id, {
          name: dish.name, // Required field
          image: storedPath,
        });
      } catch (error) {
        console.error(
          `Failed to update image URL (dish name: ${dish?.name}) in Server database:`,
          error
        );
      }
    }
  };

  // Add handler for manual URL input
  const handleImageUrlChange = (url: string) => {
    setImageUrlInput(url);
    setImageUrl(url);
    handleInputChange('image', url);

    if (!url.includes('cestasmart/')) {
      return;
    }

    resolveDisplayImageUrl(url)
      .then(displayUrl => {
        if (displayUrl) {
          setImageUrlInput(displayUrl);
        }
      })
      .catch(() => undefined);
  };

  const handleImageDeleted = async () => {
    setImageUrl('');
    setImageUrlInput('');
    handleInputChange('image', '');

    // If we're in edit mode and have a dish ID, immediately update Server
    if (mode === 'edit' && dish?.id) {
      try {
        // We need to provide the name field as required by IDishServerUpdate
        await serverService.dishes.updateDish(dish.id, {
          name: dish.name, // Required field
          image: '',
        });
      } catch (error) {
        console.error(`Failed to delete image from the Bucket (dish name: ${dish?.name}):`, error);
      }
    }
  };

  const totals = calculateTotals();
  const isEditMode = mode === 'edit';
  const modalTitle = isEditMode
    ? `Edit Dish - ${dish?.name || ''} (id: ${dish?.id || ''})`
    : 'Add New Dish';
  const submitButtonText = isEditMode ? t('common.Update', 'Update') : t('common.Save', 'Save');

  // Add this function after the SIZE_FORMAT_OPTIONS constant
  const getSizeFormatLabel = (sizeFormat: string): string => {
    // Map the size format values to their translation keys
    const sizeFormatMap: Record<string, string> = {
      g: 'Sizes.g',
      ml: 'Sizes.ml',
      // 'kg': 'Sizes.kg',
      // 'l': 'Sizes.l',
      ud: 'Sizes.ud',
      docena: 'Sizes.docena', // TODO: check if this is correct
      // m: 'Sizes.m',
      // 'sm': 'Sizes.sm',
      // 'mm': 'Sizes.mm',
      // Add all the new formats with proper translation keys
      // 'piece': 'Sizes.piece',
      // gram: 'Sizes.gram',
      // 'kilogram': 'Sizes.kilogram',
      // milliliter: 'Sizes.milliliter',
      // 'liter': 'Sizes.liter',
      // 'tablespoon': 'Sizes.tablespoon',
      // 'teaspoon': 'Sizes.teaspoon',
      // 'cup': 'Sizes.cup',
      // 'ounce': 'Sizes.ounce',
      // 'pound': 'Sizes.pound'
    };

    const translationKey = sizeFormatMap[sizeFormat.toLowerCase()];
    if (translationKey && translationKey.startsWith('Sizes.')) {
      return t(translationKey);
    }

    return sizeFormat;
  };

  const handleProductClick = (seller: ESeller | EGenericSeller, id: string) => {
    if (seller && id) {
      if (seller === EGenericSeller.GENERIC_PRODUCTS) {
        setEditingGenericProductId(id);
        setEditingGenericProductSeller(seller as EGenericSeller);
      } else {
        setEditingProductId(id);
        setEditingProductSeller(seller as ESeller);
      }
    }
  };

  const handleCloseEditProductModal = () => {
    setEditingProductId(null);
    setEditingProductSeller(null);
  };

  const handleEditProductModalSubmit = (formData: any, seller: ESeller) => {
    if (editingProductId && editingProductSeller) {
      dispatch(updateProductAction({ seller, product: formData }) as any);
      handleCloseEditProductModal();
    }
  };
  const handleCloseEditGenericProductModal = () => {
    setEditingGenericProductId(null);
    setEditingGenericProductSeller(null);
  };

  return (
    <>
      <DishFormView
        open={open}
        onClose={onClose}
        formData={formData}
        selectedProducts={getSelectedProductsForView(selectedProducts)}
        productModalOpen={productModalOpen}
        genericProductModalOpen={genericProductModalOpen}
        imageUrl={imageUrl}
        imageUrlInput={imageUrlInput}
        isEditMode={isEditMode}
        modalTitle={modalTitle}
        submitButtonText={submitButtonText}
        dishId={mode === 'edit' ? dish?.id : idByUseDishId} // Pass the correct dishId
        totals={totals}
        productsState={productsState}
        genericProducts={genericProducts}
        onInputChange={handleInputChange}
        onImageUrlChange={handleImageUrlChange}
        onImageUploaded={handleImageUploaded}
        onProductSelect={handleProductSelect}
        onGenericProductSelect={handleGenericProductSelect}
        onRemoveProduct={handleRemoveProduct}
        onUpdateProductSize={handleUpdateProductSize}
        onOpenProductModal={handleOpenProductModal}
        onCloseProductModal={handleCloseProductModal}
        onOpenGenericProductModal={handleOpenGenericProductModal}
        onCloseGenericProductModal={handleCloseGenericProductModal}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        onImageDeleted={handleImageDeleted}
        onProcessedImageChange={handleProcessedImageChange}
        onProductClick={handleProductClick}
      />
      {editingProductId && editingProductSeller && (
        <ProductEditModal
          open={!!(editingProductId && editingProductSeller)}
          onClose={handleCloseEditProductModal}
          productId={editingProductId}
          seller={editingProductSeller}
          onSubmit={handleEditProductModalSubmit}
        />
      )}
      {editingGenericProductId && editingGenericProductSeller && (
        <GenericProductEditModal
          open={!!(editingGenericProductId && editingGenericProductSeller)}
          onClose={handleCloseEditGenericProductModal}
          productId={editingGenericProductId}
        />
      )}
    </>
  );
};
