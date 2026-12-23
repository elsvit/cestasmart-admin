import { IGenericProductCopy } from '~/types/IGenericProduct';

export interface GenericProductSelectionModalProps {
  open: boolean;
  onClose: () => void;
  onProductSelect: (params: IGenericProductCopy | IGenericProductCopy[]) => void;
  multiple?: boolean;
  title?: string;
  submitButtonText?: string;
}
