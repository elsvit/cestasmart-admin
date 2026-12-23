import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '~/store/store';
import { IDish } from '~/types/IDish';
import { removeDishAction, uploadToServerAction } from '~/store/dishes';

export const useDishesActions = (dishesList: IDish[]) => {
  const dispatch = useDispatch<AppDispatch>();

  // Modal states
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedDishForEdit, setSelectedDishForEdit] = useState<IDish | null>(null);

  const [isDuplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [selectedDishForDuplicate, setSelectedDishForDuplicate] = useState<IDish | null>(null);

  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedDishForDelete, setSelectedDishForDelete] = useState<IDish | null>(null);

  // New modal state for image removal
  const [isRemoveImageModalOpen, setRemoveImageModalOpen] = useState(false);
  const [selectedDishForImageRemoval, setSelectedDishForImageRemoval] = useState<IDish | null>(
    null
  );

  const [isDishSelectionModalOpen, setDishSelectionModalOpen] = useState(false);

  const [isDishesListModalOpen, setDishesListModalOpen] = useState(false);

  const [isUploading, setIsUploading] = useState(false);

  // Helper function to generate a unique dish name
  const generateUniqueDishName = (baseName: string): string => {
    let newName = `${baseName} (Copy)`;
    let counter = 1;

    while (dishesList.some(dish => dish.name === newName)) {
      newName = `${baseName} (Copy ${counter})`;
      counter++;
    }

    return newName;
  };

  // Helper function to check if dish has images
  const hasImages = (dish: IDish): boolean => {
    return (
      !!(dish.image && dish.image.trim() !== '') ||
      !!(dish.thumbnail && dish.thumbnail.trim() !== '')
    );
  };

  // Action handlers
  const handleCreateDish = () => {
    setCreateModalOpen(true);
  };

  const handleCloseCreateModal = () => {
    setCreateModalOpen(false);
  };

  const handleEditDish = (dish: IDish) => {
    setSelectedDishForEdit(dish);
    setEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditModalOpen(false);
    setSelectedDishForEdit(null);
  };

  const handleDuplicateDish = (dish: IDish) => {
    const duplicatedDish: IDish = {
      ...dish,
      id: '',
      name: generateUniqueDishName(dish.name),
    };
    setSelectedDishForDuplicate(duplicatedDish);
    setDuplicateModalOpen(true);
  };

  const handleCloseDuplicateModal = () => {
    setDuplicateModalOpen(false);
    setSelectedDishForDuplicate(null);
  };

  const handleDeleteDish = (dish: IDish) => {
    // Check if dish has images
    if (hasImages(dish)) {
      // Show image removal modal first
      setSelectedDishForImageRemoval(dish);
      setRemoveImageModalOpen(true);
    } else {
      // Proceed directly to delete modal
      setSelectedDishForDelete(dish);
      setDeleteModalOpen(true);
    }
  };

  const handleCloseDeleteModal = () => {
    setDeleteModalOpen(false);
    setSelectedDishForDelete(null);
  };

  const handleConfirmDelete = () => {
    if (selectedDishForDelete) {
      dispatch(removeDishAction(selectedDishForDelete.id) as any);
      handleCloseDeleteModal();
    }
  };

  // New handlers for image removal modal
  const handleCloseRemoveImageModal = () => {
    setRemoveImageModalOpen(false);
    setSelectedDishForImageRemoval(null);
  };

  const handleImageRemoved = () => {
    // After image is removed, proceed to delete the dish
    if (selectedDishForImageRemoval) {
      setSelectedDishForDelete(selectedDishForImageRemoval);
      setDeleteModalOpen(true);
    }
    handleCloseRemoveImageModal();
  };

  const handleCloseDishSelectionModal = () => {
    setDishSelectionModalOpen(false);
  };

  const handleDishSelect = (selectedDish: IDish) => {
    setSelectedDishForDuplicate(selectedDish);
    setDuplicateModalOpen(true);
    handleCloseDishSelectionModal();
  };

  const handleUploadToServer = async () => {
    setIsUploading(true);
    try {
      await dispatch(uploadToServerAction() as any);
    } catch (error) {
      console.error('Error uploading dishes to Server:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return {
    // Modal states
    isCreateModalOpen,
    isEditModalOpen,
    selectedDishForEdit,
    isDuplicateModalOpen,
    selectedDishForDuplicate,
    isDeleteModalOpen,
    selectedDishForDelete,
    isRemoveImageModalOpen,
    selectedDishForImageRemoval,
    isDishSelectionModalOpen,
    isDishesListModalOpen,
    isUploading,

    // Action handlers
    handleCreateDish,
    handleCloseCreateModal,
    handleEditDish,
    handleCloseEditModal,
    handleDuplicateDish,
    handleCloseDuplicateModal,
    handleDeleteDish,
    handleCloseDeleteModal,
    handleConfirmDelete,
    handleCloseRemoveImageModal,
    handleImageRemoved,
    handleCloseDishSelectionModal,
    handleDishSelect,
    handleUploadToServer,
    setDishesListModalOpen,
  };
};
