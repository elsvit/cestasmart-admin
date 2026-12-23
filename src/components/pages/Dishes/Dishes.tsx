import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { Box, Card, CardContent } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { getDishesAction } from '~/store/dishes';
import { AppDispatch } from '~/store/store';
import './dishes.scss';

import {
  DishesHeader,
  SearchSection,
  FilterSection,
  DishesList,
  useDishesState,
  useDishesActions,
  useDishesSearch,
} from './components';
import {
  DishAddModal,
  DishEditModal,
  DishSelectionModal,
  DishesListModal,
} from '~/components/modals';
import { DeleteDishModal, RemoveImageBeforeDeleteModal } from './modals';
import { DishFilterModal } from '~/components/modals/DishFilter';
import { DishFilterData } from '~/components/modals/DishFilter/types';
import { applyDishFilters } from '~/utils/dishFilters';
import {
  COURSE,
  CUISINE,
  PREPARATION_METHOD,
  DIETARY_CATEGORY,
  MEAL_TIME,
} from '~/constants/dishes';

export const Dishes: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  // Use custom hooks for state management
  const { dishesList, productsState, genericProducts } = useDishesState();
  const { searchTerm, searchFilter, filteredDishes, setSearchTerm, setSearchFilter, clearSearch } =
    useDishesSearch(dishesList);

  const {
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
  } = useDishesActions(dishesList);

  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<DishFilterData>({});

  useEffect(() => {
    // Load dishes when component mounts
    dispatch(getDishesAction() as any);
  }, [dispatch]);

  // Search handlers
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSearchFilterChange = (event: any) => {
    setSearchFilter(event.target.value as 'all' | 'name' | 'difficulty' | 'tags');
  };

  const handleOpenFilter = () => {
    setFilterModalOpen(true);
  };

  const handleCloseFilter = () => {
    setFilterModalOpen(false);
  };

  const handleApplyFilters = (filters: DishFilterData) => {
    setActiveFilters(filters);
  };

  const handleClearAllFilters = () => {
    setActiveFilters({});
  };

  const handleRemoveFilter = (filterKey: keyof DishFilterData) => {
    setActiveFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[filterKey];
      return newFilters;
    });
  };

  // Apply both search and filter filters to dishes
  const finalFilteredDishes = useMemo(() => {
    // First apply the search filters (from useDishesSearch)
    let result = filteredDishes;

    // Then apply the additional filters (from DishFilter modal)
    if (Object.keys(activeFilters).length > 0) {
      result = applyDishFilters(result, activeFilters);
    }

    return result;
  }, [filteredDishes, activeFilters]);

  return (
    <div className='dishes-wrapper'>
      {/* Fixed Header Section */}
      <div className='dishes-fixed-header'>
        <DishesHeader
          onUploadToServer={handleUploadToServer}
          onShowAllDishes={() => setDishesListModalOpen(true)}
          onCreateDish={handleCreateDish}
          onOpenFilter={handleOpenFilter}
          isUploading={isUploading}
        />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <SearchSection
            searchTerm={searchTerm}
            searchFilter={searchFilter}
            filteredDishesCount={finalFilteredDishes.length}
            totalDishesCount={dishesList.length}
            onSearchChange={handleSearchChange}
            onSearchFilterChange={handleSearchFilterChange}
            onClearSearch={clearSearch}
          />
          <FilterSection
            activeFilters={activeFilters}
            onOpenFilter={handleOpenFilter}
            onClearAllFilters={handleClearAllFilters}
            onRemoveFilter={handleRemoveFilter}
          />
        </Box>
      </div>

      {/* Scrollable Content Section */}
      <div className='dishes-scrollable-content'>
        <Card>
          <CardContent>
            <DishesList
              dishesList={finalFilteredDishes}
              productsState={productsState}
              genericProducts={genericProducts}
              onCreateDish={handleCreateDish}
              onDeleteDish={handleDeleteDish}
              onDuplicateDish={handleDuplicateDish}
              onEditDish={handleEditDish}
            />
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <DishAddModal open={isCreateModalOpen} onClose={handleCloseCreateModal} />

      <DishAddModal
        open={isDuplicateModalOpen}
        onClose={handleCloseDuplicateModal}
        initialDish={selectedDishForDuplicate}
      />

      <DishEditModal
        open={isEditModalOpen}
        onClose={handleCloseEditModal}
        dish={selectedDishForEdit}
      />

      <RemoveImageBeforeDeleteModal
        open={isRemoveImageModalOpen}
        dish={selectedDishForImageRemoval}
        onClose={handleCloseRemoveImageModal}
        onImageRemoved={handleImageRemoved}
      />

      <DeleteDishModal
        open={isDeleteModalOpen}
        dish={selectedDishForDelete}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
      />

      <DishSelectionModal
        open={isDishSelectionModalOpen}
        onClose={handleCloseDishSelectionModal}
        onDishSelect={handleDishSelect}
        mode='copy'
      />

      <DishesListModal open={isDishesListModalOpen} onClose={() => setDishesListModalOpen(false)} />

      <DishFilterModal
        open={filterModalOpen}
        onClose={handleCloseFilter}
        onApplyFilters={handleApplyFilters}
        initialFilters={activeFilters}
      />
    </div>
  );
};
