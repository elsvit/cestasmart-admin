import React, { useState, useEffect } from 'react';
import { TextField, Box } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { IGenericProductCategory } from '~/types/IGenericProduct';
import { GenericCategoryFormData, GenericCategoryFormProps } from './types';

export const GenericCategoryForm: React.FC<GenericCategoryFormProps> = ({
  initialData,
  categories,
  excludeId,
  onSubmit,
  // onCancel,
}) => {
  const { t } = useTranslation();

  const [formData, setFormData] = useState<GenericCategoryFormData>({
    name: initialData?.name || '',
    nameEn: initialData?.nameEn || '',
  });

  const [errors, setErrors] = useState<{ name?: string; nameEn?: string }>({});

  // Update form data when initialData changes (for edit mode)
  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  // Helper function to check if category name already exists (excluding current category)
  const isCategoryNameExists = (
    name: string,
    categories: IGenericProductCategory[],
    excludeId?: string
  ): boolean => {
    return categories.some(
      cat => cat.id !== excludeId && cat.name.toLowerCase().trim() === name.toLowerCase().trim()
    );
  };

  const handleInputChange = (field: keyof GenericCategoryFormData, value: string) => {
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
      nameEn: formData.nameEn?.trim(),
    });
  };

  // const handleCancel = () => {
  //   setFormData({ name: initialData?.name || '', nameEn: initialData?.nameEn || '' });
  //   setErrors({});
  //   onCancel();
  // };

  return (
    <form onSubmit={handleSubmit} id='generic-category-form'>
      <Box className='form-content' gap={2}>
        <TextField
          label={'Nompbre (Español)'}
          value={formData.name}
          onChange={e => handleInputChange('name', e.target.value)}
          fullWidth
          error={!!errors.name}
          helperText={errors.name}
          autoFocus
          required
        />
        <TextField
          label={'Name (English)'}
          value={formData.nameEn}
          onChange={e => handleInputChange('nameEn', e.target.value)}
          fullWidth
          error={!!errors.nameEn}
          helperText={errors.nameEn}
          autoFocus
          required
        />
      </Box>
    </form>
  );
};
