import { IDish } from '~/types/IDish';

export interface DishesListModalProps {
  open: boolean;
  onClose: () => void;
  dishes: IDish[];
  title?: string;
}
