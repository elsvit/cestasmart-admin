export interface CategoryFormData {
  name: string;
}

export interface CategoryFormProps {
  initialData?: CategoryFormData;
  categories: any[];
  seller: any;
  excludeId?: string;
  onSubmit: (data: CategoryFormData) => void;
  onCancel: () => void;
}
