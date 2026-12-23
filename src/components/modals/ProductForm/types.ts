import { IProduct, ESeller } from '~/types/IProduct';
import { EVitamin, EMineral, EAllergen } from '~/types/IElement';
import { ESizeFormat, EPackaging } from '~/types/ISizes';

export interface ProductFormData {
  seller?: string;
  name: string;
  brand?: string;
  quantity: number;
  packaging: EPackaging;
  sizeFormat: ESizeFormat;
  size: number;
  image?: string;
  thumbnail?: string;
  price: number;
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
  vitamins?: EVitamin[]; // Changed to array
  minerals?: EMineral[]; // Changed to array
  allergens?: EAllergen[]; // Changed to array
  storageConditions?: string;
}

// Create a specific interface for initial product data with proper array types
export interface InitialProductData {
  seller?: string;
  name?: string;
  brand?: string;
  quantity?: number;
  packaging?: EPackaging;
  sizeFormat?: ESizeFormat;
  size?: number;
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

export interface FormErrors {
  seller?: string;
  name?: string;
  brand?: string;
  quantity?: string;
  packaging?: string;
  sizeFormat?: string;
  size?: string;
  image?: string;
  thumbnail?: string;
  price?: string;
  protein?: string;
  fat?: string;
  carbohydrates?: string;
  calories?: string;
  salt?: string;
  sugar?: string;
  fiber?: string;
  saturatedFat?: string;
  monounsaturatedFat?: string;
  polyunsaturatedFat?: string;
  cholesterol?: string;
  sodium?: string;
  vitamins?: string;
  minerals?: string;
  allergens?: string;
  storageConditions?: string;
}

export interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  seller: ESeller;
  categoryId?: string;
  mode: 'add' | 'edit';
  productId?: string;
  product?: IProduct; // Required for edit mode
  initialProductData?: InitialProductData; // Updated to use proper array types
  onSubmit: (formData: ProductFormData, seller: ESeller, categoryId?: string) => void; // New prop for submit handler
  renderHeaderRight?: React.ReactNode; // New prop for custom header content
  renderRightBlock?: React.ReactNode; // New prop for right block content
  onArrowClick?: () => void; // New prop for arrow button click handler
  showArrowButton?: boolean; // New prop to control arrow button visibility
  isArrowLoading?: boolean; // New prop for arrow button loading state
  isRightBlockVisible?: boolean; // New prop to control right block visibility
  rightBlockType?: 'iframe' | 'image'; // New prop to control right block type
}
