import React, { useState, useEffect } from 'react';
import { TextField, Box } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { ESeller, IProductCategory } from '~/types/IProduct';
import { CategoryFormData, CategoryFormProps } from './types';

export const CategoryForm: React.FC<CategoryFormProps> = ({
  initialData,
  categories,
  excludeId,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslation();

  const [formData, setFormData] = useState<CategoryFormData>({
    name: initialData?.name || '',
  });

  const [errors, setErrors] = useState<{ name?: string }>({});

  // Update form data when initialData changes (for edit mode)
  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const isCategoryNameExists = (
    name: string,
    categories: IProductCategory[],
    excludeId?: string
  ): boolean => {
    const checkCategory = (cats: IProductCategory[]): boolean => {
      for (const category of cats) {
        // Skip the current category being updated
        if (excludeId && category.id?.toString() === excludeId) {
          continue;
        }

        if (category.name?.toLowerCase().trim() === name.toLowerCase().trim()) {
          return true;
        }
        if (category.categories && category.categories.length > 0) {
          if (checkCategory(category.categories)) {
            return true;
          }
        }
      }
      return false;
    };

    return checkCategory(categories);
  };

  const handleInputChange = (field: keyof CategoryFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: { name?: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = t('common.Name') + ' ' + t('common.Required', 'is required');
    } else if (isCategoryNameExists(formData.name.trim(), categories, excludeId)) {
      newErrors.name = t('common.CategoryNameExists', 'Category name already exists');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onSubmit({
      name: formData.name.trim(),
    });
  };

  const handleCancel = () => {
    setFormData({ name: initialData?.name || '' });
    setErrors({});
    onCancel();
  };

  return (
    <form onSubmit={handleSubmit} id='category-form'>
      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          label={t('common.Name')}
          value={formData.name}
          onChange={e => handleInputChange('name', e.target.value)}
          error={!!errors.name}
          helperText={errors.name}
          required
          autoFocus
        />
      </Box>
    </form>
  );
};
