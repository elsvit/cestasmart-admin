import { IProduct, ESeller } from '~/types/IProduct';

export interface MercadonaProductEditModalProps {
  open: boolean;
  onClose: () => void;
  product: IProduct;
  seller: ESeller;
  onSubmit: (formData: any, seller: ESeller, categoryId?: string) => void;
}
