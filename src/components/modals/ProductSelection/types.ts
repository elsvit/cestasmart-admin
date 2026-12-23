import { IProductCopy } from '~/types/IProduct';

export interface ProductSelectionModalProps {
  open: boolean;
  onClose: () => void;
  onProductSelect: (params: IProductCopy | IProductCopy[]) => void;
  multiple?: boolean;
  title?: string;
  submitButtonText?: string;
}
