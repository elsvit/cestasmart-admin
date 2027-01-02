// Existing modals with named exports
export { CategoryAddModal } from './CategoryAdd';
export { CategoryEditModal } from './CategoryEdit';
export { confirm as Confirm } from './Confirm';
export { DishAddModal } from './DishAdd';
export { DishEditModal } from './DishEdit';
export { DishFormModal } from './DishForm';
export { DishSelectionModal } from './DishSelection';
export { DishesListModal } from './DishesList';
export { MercadonaProductEditModal } from './MercadonaProductEdit';
export { CarrefourProductEditModal } from './CarrefourProductEdit';
export { Modal } from './Modal';
export { ProductAddModal } from './ProductAdd';
export { ProductEditModal } from './ProductEdit';
export { ProductFormModal } from './ProductForm';
export { ProductSelectionModal } from './ProductSelection';

// New generic product modals - re-export all from modules
export { GenericCategoryAddModal } from './GenericCategoryAdd';
export { GenericCategoryEditModal } from './GenericCategoryEdit';
export { GenericCategoryForm } from './GenericCategoryForm';
export { GenericProductAddModal } from './GenericProductAdd';
export { GenericProductEditModal } from './GenericProductEdit';
export { GenericProductForm, GenericProductFormModal } from './GenericProductForm';
export { GenericProductSelectionModal } from './GenericProductSelection';

// Common form components
export { CategoryForm } from './CategoryForm';
export type { CategoryFormData, CategoryFormProps } from './CategoryForm';

export { CommonDialog } from './CommonDialog';
export { CatalogSyncReportModal } from './CatalogSyncReport';

export { DishFilterModal } from './DishFilter/DishFilterModal';
export type { DishFilterModalProps, DishFilterData } from './DishFilter/types';
