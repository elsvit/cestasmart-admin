import { IProduct, ESeller } from '~/types/IProduct';

export interface ProductEditModalProps {
  open: boolean;
  onClose: () => void;
  seller: ESeller;
  productId: string;
  onSubmit: (formData: any, seller: ESeller, categoryId?: string) => void;
}
