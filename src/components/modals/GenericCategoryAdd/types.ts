import { ESeller } from '~/types/IProduct';

export interface GenericCategoryAddModalProps {
  open: boolean;
  onClose: () => void;
  parentCategoryId?: string;
  seller: ESeller;
}
