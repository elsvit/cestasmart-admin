import { ESeller } from '~/types/IProduct';

export interface CategoryEditModalProps {
  open: boolean;
  onClose: () => void;
  categoryId: string;
  seller: ESeller;
}
