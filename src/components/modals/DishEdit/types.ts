import { IDish } from '~/types/IDish';
export interface DishEditModalProps {
  open: boolean;
  onClose: () => void;
  dish: IDish | null;
}
