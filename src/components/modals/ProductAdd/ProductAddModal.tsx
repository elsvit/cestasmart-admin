import React from 'react';
import { ESeller } from '~/types/IProduct';
import { EVitamin, EMineral, EAllergen } from '~/types/IElement';
import { EPackaging, ESizeFormat, EUdSizeFormat } from '~/types/ISizes';
import ProductFormModal from '../ProductForm/ProductFormModal';

// Create a proper interface for initial product data
interface InitialProductData {
  seller?: string;
  name?: string;
  brand?: string;
  quantity?: number;
  packaging?: EPackaging;
  sizeFormat?: ESizeFormat;
  size?: number;
  udSizeFormat?: EUdSizeFormat;
  udSize?: number;
  image?: string;
  thumbnail?: string;
  price?: number;
  protein?: number;
  fat?: number;
  carbohydrates?: number;
  calories?: number;
  salt?: number;
  sugar?: number;
  fiber?: number;
  saturatedFat?: number;
  monounsaturatedFat?: number;
  polyunsaturatedFat?: number;
  cholesterol?: number;
  sodium?: number;
  vitamins?: EVitamin[]; // Proper array type
  minerals?: EMineral[]; // Proper array type
  allergens?: EAllergen[]; // Proper array type
  storageConditions?: string;
}

interface ProductAddModalProps {
  open: boolean;
  onClose: () => void;
  seller: ESeller;
  initialProductData?: InitialProductData; // Updated to use proper array types
  onSubmit: (formData: any, seller: ESeller, categoryId?: string) => void;
}

const ProductAddModal: React.FC<ProductAddModalProps> = ({
  open,
  onClose,
  seller,
  initialProductData,
  onSubmit,
}) => {
  // Ensure nutritional values are properly typed as numbers
  const normalizedInitialData: InitialProductData | undefined = initialProductData
    ? {
        ...initialProductData,
        // Keep numbers as numbers, don't convert to strings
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
        // Keep arrays as they are - no need to normalize them
        vitamins: initialProductData.vitamins || [],
        minerals: initialProductData.minerals || [],
        allergens: initialProductData.allergens || [],
      }
    : undefined;

  return (
    <ProductFormModal
      open={open}
      onClose={onClose}
      seller={seller}
      mode='add'
      initialProductData={normalizedInitialData}
      onSubmit={onSubmit}
    />
  );
};

export default ProductAddModal;
