import { IProduct, ESeller, IProductCategory } from '~/types/IProduct';

export interface CarrefourProductEditModalProps {
  open: boolean;
  onClose: () => void;
  seller: ESeller;
  product: IProduct;
  onSubmit: (formData: any, seller: ESeller, categoryId?: string) => void;
  categories: IProductCategory[]; // Add this prop
}
