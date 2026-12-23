import { IGenericProduct } from '~/types/IGenericProduct';

export interface GenericProductItemProps {
  product: IGenericProduct;
  categoryId: string;
  onEdit: (categoryId: string, productId: string) => void;
  onDelete: (categoryId: string, productId: string) => void;
}
