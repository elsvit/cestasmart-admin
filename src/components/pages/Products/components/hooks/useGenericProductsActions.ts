import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '~/store/store';
import {
  addGenericCategoryAction,
  updateGenericCategoryAction,
  removeGenericCategoryAction,
  addGenericProductAction,
  updateGenericProductAction,
  removeGenericProductAction,
  resetGenericProductsAction,
} from '~/store/genericProducts';
import { useTranslation } from 'react-i18next';

export const useGenericProductsActions = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  // State for generic products modals
  const [isGenericCategoryAddModalOpen, setGenericCategoryAddModalOpen] = useState(false);
  const [isGenericCategoryEditModalOpen, setGenericCategoryEditModalOpen] = useState(false);
  const [isGenericProductAddModalOpen, setGenericProductAddModalOpen] = useState(false);
  const [isGenericProductEditModalOpen, setGenericProductEditModalOpen] = useState(false);
  const [isGenericProductJsonImportModalOpen, setGenericProductJsonImportModalOpen] = useState(false);

  // State for selected general items
  const [selectedGenericCategoryId, setSelectedGenericCategoryId] = useState<string>('');
  const [selectedGenericProductId, setSelectedGenericProductId] = useState<string>('');

  const handleAddGenericCategory = () => {
    setGenericCategoryAddModalOpen(true);
  };

  const handleEditGenericCategory = (categoryId: string) => {
    setSelectedGenericCategoryId(categoryId);
    setGenericCategoryEditModalOpen(true);
  };

  const handleDeleteGenericCategory = (categoryId: string) => {
    if (
      window.confirm(
        t(
          'GenericProducts.ConfirmDeleteCategory',
          'Are you sure you want to delete this category and all its products?'
        )
      )
    ) {
      dispatch(removeGenericCategoryAction({ categoryId }));
    }
  };

  const handleAddGenericProduct = (categoryId: string) => {
    setSelectedGenericCategoryId(categoryId);
    setGenericProductAddModalOpen(true);
  };

  const handleGenerateGenericProductsFromJson = () => {
    setGenericProductJsonImportModalOpen(true);
  };

  const handleEditGenericProduct = (categoryId: string, productId: string) => {
    setSelectedGenericCategoryId(categoryId);
    setSelectedGenericProductId(productId);
    setGenericProductEditModalOpen(true);
  };

  const handleDeleteGenericProduct = (categoryId: string, productId: string) => {
    if (
      window.confirm(
        t('GenericProducts.ConfirmDeleteProduct', 'Are you sure you want to delete this product?')
      )
    ) {
      dispatch(removeGenericProductAction({ categoryId, productId }));
    }
  };

  const handleResetGenericProducts = () => {
    dispatch(resetGenericProductsAction());
  };

  const handleCloseGenericCategoryAddModal = () => {
    setGenericCategoryAddModalOpen(false);
  };

  const handleCloseGenericCategoryEditModal = () => {
    setGenericCategoryEditModalOpen(false);
    setSelectedGenericCategoryId('');
  };

  const handleCloseGenericProductAddModal = () => {
    setGenericProductAddModalOpen(false);
    setSelectedGenericCategoryId('');
  };

  const handleCloseGenericProductEditModal = () => {
    setGenericProductEditModalOpen(false);
    setSelectedGenericCategoryId('');
    setSelectedGenericProductId('');
  };

  const handleCloseGenericProductJsonImportModal = () => {
    setGenericProductJsonImportModalOpen(false);
  };

  return {
    // State
    isGenericCategoryAddModalOpen,
    isGenericCategoryEditModalOpen,
    isGenericProductAddModalOpen,
    isGenericProductEditModalOpen,
    isGenericProductJsonImportModalOpen,
    selectedGenericCategoryId,
    selectedGenericProductId,

    // Actions
    handleAddGenericCategory,
    handleEditGenericCategory,
    handleDeleteGenericCategory,
    handleAddGenericProduct,
    handleGenerateGenericProductsFromJson,
    handleEditGenericProduct,
    handleDeleteGenericProduct,
    handleResetGenericProducts,

    // Close handlers
    handleCloseGenericCategoryAddModal,
    handleCloseGenericCategoryEditModal,
    handleCloseGenericProductAddModal,
    handleCloseGenericProductEditModal,
    handleCloseGenericProductJsonImportModal,
  };
};
