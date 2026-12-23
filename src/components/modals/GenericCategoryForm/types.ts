import { IGenericProductCategory } from '~/types/IGenericProduct';

export interface GenericCategoryFormData {
  name: string;
  nameEn?: string;
}

export interface GenericCategoryFormProps {
  initialData?: GenericCategoryFormData;
  categories: IGenericProductCategory[];
  excludeId?: string;
  onSubmit: (data: GenericCategoryFormData) => void;
  onCancel: () => void;
}
