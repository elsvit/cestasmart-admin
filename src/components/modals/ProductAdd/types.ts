import { ESeller } from '~/types/IProduct';

export interface ProductAddModalProps {
  open: boolean;
  onClose: () => void;
  categoryId?: string;
  seller: ESeller;
  onSubmit: (formData: any, seller: ESeller, categoryId?: string) => void;
}
