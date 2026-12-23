import { ESeller } from '~/types/IProduct';
import { DishFormData, SelectedProduct, SelectedProductForView } from '../types';
import { EGenericSeller } from '~/types/IGenericProduct';

export interface ISelectedProductViewData {
  image: string;
  name: string;
  seller: string;
  size: number;
  sizeFormat: string;
  pricePerUnit: number;
  totalPrice: number;
  caloriesPerUnit: number;
  totalCalories: number;
  protein: number;
  fat: number;
  carbohydrates: number;
}

export interface DishFormViewProps {
  open: boolean;
  onClose: () => void;
  formData: DishFormData;
  selectedProducts: SelectedProductForView[];
  productModalOpen: boolean;
  genericProductModalOpen: boolean;
  imageUrl: string;
  imageUrlInput: string;
  isEditMode: boolean;
  modalTitle: string;
  submitButtonText: string;
  dishId?: string; // Add dishId prop
  totals: {
    totalPrice: number;
    calories: number;
    protein: number;
    fat: number;
    carbohydrates: number;
    weight: number;
  };
  productsState: any;
  genericProducts: any[];
  onInputChange: (field: keyof DishFormData, value: any) => void;
  onImageUrlChange: (url: string) => void;
  onImageUploaded: (imageUrl: string) => void;
  onProductSelect: (products: any) => void;
  onGenericProductSelect: (products: any) => void;
  onRemoveProduct: (index: number) => void;
  onUpdateProductSize: (index: number, size: number) => void;
  onOpenProductModal: () => void;
  onCloseProductModal: () => void;
  onOpenGenericProductModal: () => void;
  onCloseGenericProductModal: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  onImageDeleted?: () => void; // Add this prop
  onProcessedImageChange?: (
    processedImage: {
      imageFile: File;
      originalSize: number;
      imageSize: number;
    } | null
  ) => void;
  onProductClick: (seller: ESeller | EGenericSeller, id: string) => void;
}
