import { ESeller } from '~/types/IProduct';

export interface CategoryAddModalProps {
  open: boolean;
  onClose: () => void;
  parentCategoryId?: string;
  seller: ESeller;
}
