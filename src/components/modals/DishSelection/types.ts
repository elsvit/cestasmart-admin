import { IDish } from '~/types/IDish';

export interface DishSelectionModalProps {
  open: boolean;
  onClose: () => void;
  onDishSelect: (dish: IDish) => void;
  title?: string;
  submitButtonText?: string;
}
