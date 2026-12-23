import { IDish } from '~/types/IDish';

export interface DishAddModalProps {
  open: boolean;
  onClose: () => void;
  initialDish?: IDish | null;
}
