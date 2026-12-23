import { ESeller } from '~/types/IProduct';

export interface GenericProductAddModalProps {
  open: boolean;
  onClose: () => void;
  categoryId?: string;
  seller: ESeller;
}
