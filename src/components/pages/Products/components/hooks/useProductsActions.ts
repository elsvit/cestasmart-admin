import { useDispatch } from 'react-redux';
import { AppDispatch } from '~/store/store';
import { ESeller, EProductsTypes } from '~/types/IProduct';
import { EPackaging, ESizeFormat } from '~/types/ISizes';
import { IProduct } from '~/types/IProduct';
import { IGenericProduct } from '~/types/IGenericProduct';
import { CopiedProductData } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import {
  getMercadonaCategoryAction,
  addProductAction,
  updateProductAction,
  convertSizeFormatsAction,
} from '~/store/products';

export const useProductsActions = () => {
  const dispatch = useDispatch<AppDispatch>();

  const convertToEnum = <T extends Record<string, string>>(
    value: string | undefined,
    enumObj: T
  ): T[keyof T] | undefined => {
    if (!value) return undefined;
    return Object.values(enumObj).find(enumValue => enumValue === value) as T[keyof T] | undefined;
  };

  const handleRefreshCategory = ({ categoryId }: { categoryId: number }) => {
    dispatch(getMercadonaCategoryAction({ categoryId }) as any);
  };

  const handleEditProduct = ({ seller, productId }: { seller: ESeller; productId: string }) => {
    // This will be handled by the parent component
    return { seller, productId };
  };

  const handleExpandedProductEdit = ({
    seller,
    productId,
  }: {
    seller: ESeller;
    productId: string;
  }) => {
    // This will be handled by the parent component
    return { seller, productId };
  };

  const handleAddClick = (seller: ESeller) => {
    // This will be handled by the parent component
    return seller;
  };

  const handleAddCategory = ({ seller, categoryId }: { seller: ESeller; categoryId?: string }) => {
    // This will be handled by the parent component
    return { seller, categoryId };
  };

  const handleEditCategory = ({ seller, categoryId }: { seller: ESeller; categoryId: string }) => {
    // This will be handled by the parent component
    return { seller, categoryId };
  };

  const handleAddProductFromCategory = ({
    seller,
    categoryId,
  }: {
    seller: ESeller;
    categoryId: string;
  }) => {
    // This will be handled by the parent component
    return { seller, categoryId };
  };

  const handleCopyProduct = ({ seller, categoryId }: { seller: ESeller; categoryId: string }) => {
    // This will be handled by the parent component
    return { seller, categoryId };
  };

  const handleProductRemove = ({ seller, productId }: { seller: ESeller; productId: string }) => {
    // Implement product removal logic here
    console.log('Remove product:', productId, 'from seller:', seller);
  };

  const handleConvertSizeFormats = () => {
    dispatch(convertSizeFormatsAction() as any);
  };

  const handleLoadProducts = () => {
    // dispatch(getMercadonaProductsAction() as any);
  };

  const handleResetGenericProducts = () => {
    // This will be handled by the generic products hook
  };

  const handleGetCarrefourProductsFromJSON = () => {
    // This will be handled by the parent component
  };

  // Add submit handler for product form
  const handleProductSubmit = (
    formData: any,
    seller: ESeller,
    categoryId: string | undefined,
    mode: 'add' | 'edit',
    selectedProduct?: IProduct
  ) => {
    // Create the product object with all fields
    const productData: IProduct = {
      id: mode === 'add' ? `product/${uuidv4()}` : selectedProduct!.id || `product/${uuidv4()}`,
      seller: seller,
      name: formData.name.trim(),
      brand: formData.brand || undefined,
      quantity: formData.quantity,
      packaging: formData.packaging || undefined,
      sizeFormat: formData.sizeFormat || undefined,
      size: formData.size || undefined,
      image: formData.image || undefined,
      thumbnail: formData.thumbnail || undefined,
      price: formData.price || undefined,
      protein: formData.protein != null ? formData.protein : undefined,
      fat: formData.fat != null ? formData.fat : undefined,
      carbohydrates: formData.carbohydrates != null ? formData.carbohydrates : undefined,
      calories: formData.calories != null ? formData.calories : undefined,
      salt: formData.salt != null ? formData.salt : undefined,
      sugar: formData.sugar != null ? formData.sugar : undefined,
      fiber: formData.fiber != null ? formData.fiber : undefined,
      saturatedFat: formData.saturatedFat != null ? formData.saturatedFat : undefined,
      monounsaturatedFat:
        formData.monounsaturatedFat != null ? formData.monounsaturatedFat : undefined,
      polyunsaturatedFat:
        formData.polyunsaturatedFat != null ? formData.polyunsaturatedFat : undefined,
      cholesterol: formData.cholesterol != null ? formData.cholesterol : undefined,
      sodium: formData.sodium != null ? formData.sodium : undefined,
      vitamins: formData.vitamins || [],
      minerals: formData.minerals || [],
      allergens: formData.allergens || [],
      storageConditions: formData.storageConditions || undefined,
    };

    if (mode === 'add') {
      dispatch(
        addProductAction({
          seller: seller,
          product: productData,
          categoryId: categoryId,
        }) as any
      );
    } else {
      dispatch(updateProductAction({ seller: seller, product: productData }) as any);
    }

    return { success: true, mode };
  };

  return {
    convertToEnum,
    handleRefreshCategory,
    handleEditProduct,
    handleExpandedProductEdit,
    handleAddClick,
    handleAddCategory,
    handleEditCategory,
    handleAddProductFromCategory,
    handleCopyProduct,
    handleProductRemove,
    handleConvertSizeFormats,
    handleLoadProducts,
    handleResetGenericProducts,
    handleGetCarrefourProductsFromJSON,
    handleProductSubmit,
  };
};
