import { ESeller } from '~/types/IProduct';

export interface GenericCategoryEditModalProps {
  open: boolean;
  onClose: () => void;
  categoryId: string;
  seller: ESeller;
}
