import React from 'react';
import { Box, Button, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { DishFilterData } from '~/components/modals/DishFilter/types';
import {
  COURSE,
  CUISINE,
  PREPARATION_METHOD,
  DIETARY_CATEGORY,
  MEAL_TIME,
} from '~/constants/dishes';
import FilterListIcon from '@mui/icons-material/FilterList';

interface FilterSectionProps {
  activeFilters: DishFilterData;
  onOpenFilter: () => void;
  onClearAllFilters: () => void;
  onRemoveFilter: (filterKey: keyof DishFilterData) => void;
}

export const FilterSection: React.FC<FilterSectionProps> = ({
  activeFilters,
  onOpenFilter,
  onClearAllFilters,
  onRemoveFilter,
}) => {
  const { t } = useTranslation();

  // Helper function to render active filter names with individual deletion capability
  const renderActiveFilterNames = () => {
    const activeFilterNames: Array<{
      key: keyof DishFilterData;
      label: string;
      onDelete: () => void;
    }> = [];

    if (activeFilters.name) {
      activeFilterNames.push({
        key: 'name',
        label: `Name: ${activeFilters.name}`,
        onDelete: () => onRemoveFilter('name'),
      });
    }

    if (activeFilters.course && activeFilters.course.length > 0) {
      activeFilterNames.push({
        key: 'course',
        label: `Course: ${activeFilters.course.map(c => COURSE.find(course => course.id === c)?.name).join(', ')}`,
        onDelete: () => onRemoveFilter('course'),
      });
    }

    if (activeFilters.cuisine && activeFilters.cuisine.length > 0) {
      activeFilterNames.push({
        key: 'cuisine',
        label: `Cuisine: ${activeFilters.cuisine.map(c => CUISINE.find(cuisine => cuisine.id === c)?.name).join(', ')}`,
        onDelete: () => onRemoveFilter('cuisine'),
      });
    }

    if (activeFilters.preparationMethod && activeFilters.preparationMethod.length > 0) {
      activeFilterNames.push({
        key: 'preparationMethod',
        label: `Method: ${activeFilters.preparationMethod.map(p => PREPARATION_METHOD.find(method => method.id === p)?.name).join(', ')}`,
        onDelete: () => onRemoveFilter('preparationMethod'),
      });
    }

    if (activeFilters.dietaryCategory && activeFilters.dietaryCategory.length > 0) {
      activeFilterNames.push({
        key: 'dietaryCategory',
        label: `Diet: ${activeFilters.dietaryCategory.map(d => DIETARY_CATEGORY.find(category => category.id === d)?.name).join(', ')}`,
        onDelete: () => onRemoveFilter('dietaryCategory'),
      });
    }

    if (activeFilters.mealTime) {
      activeFilterNames.push({
        key: 'mealTime',
        label: `Meal: ${MEAL_TIME.find(m => m.id === activeFilters.mealTime)?.name}`,
        onDelete: () => onRemoveFilter('mealTime'),
      });
    }

    if (activeFilters.difficulty && activeFilters.difficulty.length > 0) {
      activeFilterNames.push({
        key: 'difficulty',
        label: `Difficulty: ${activeFilters.difficulty.join(', ')}`,
        onDelete: () => onRemoveFilter('difficulty'),
      });
    }

    if (activeFilters.tags && activeFilters.tags.length > 0) {
      activeFilterNames.push({
        key: 'tags',
        label: `Tags: ${activeFilters.tags.join(', ')}`,
        onDelete: () => onRemoveFilter('tags'),
      });
    }

    if (activeFilters.hasImage) {
      activeFilterNames.push({
        key: 'hasImage',
        label: 'Has Image',
        onDelete: () => onRemoveFilter('hasImage'),
      });
    }

    if (activeFilters.hasRecipe) {
      activeFilterNames.push({
        key: 'hasRecipe',
        label: 'Has Recipe',
        onDelete: () => onRemoveFilter('hasRecipe'),
      });
    }

    if (activeFilters.isDisabled !== undefined) {
      activeFilterNames.push({
        key: 'isDisabled',
        label: activeFilters.isDisabled ? 'Is Disabled' : 'Is Enabled',
        onDelete: () => onRemoveFilter('isDisabled'),
      });
    }

    // Handle time range filters
    if (
      activeFilters.prepTimeRange &&
      (activeFilters.prepTimeRange.min !== undefined ||
        activeFilters.prepTimeRange.max !== undefined)
    ) {
      const min = activeFilters.prepTimeRange.min || 0;
      const max = activeFilters.prepTimeRange.max || 120;
      activeFilterNames.push({
        key: 'prepTimeRange',
        label: `Prep Time: ${min}-${max} min`,
        onDelete: () => onRemoveFilter('prepTimeRange'),
      });
    }

    if (
      activeFilters.cookTimeRange &&
      (activeFilters.cookTimeRange.min !== undefined ||
        activeFilters.cookTimeRange.max !== undefined)
    ) {
      const min = activeFilters.cookTimeRange.min || 0;
      const max = activeFilters.cookTimeRange.max || 180;
      activeFilterNames.push({
        key: 'cookTimeRange',
        label: `Cook Time: ${min}-${max} min`,
        onDelete: () => onRemoveFilter('cookTimeRange'),
      });
    }

    if (
      activeFilters.ratingRange &&
      (activeFilters.ratingRange.min !== undefined || activeFilters.ratingRange.max !== undefined)
    ) {
      const min = activeFilters.ratingRange.min || 0;
      const max = activeFilters.ratingRange.max || 5;
      activeFilterNames.push({
        key: 'ratingRange',
        label: `Rating: ${min}-${max}`,
        onDelete: () => onRemoveFilter('ratingRange'),
      });
    }

    return activeFilterNames;
  };

  // Check if there are any active filters
  const hasActiveFilters = (): boolean => {
    return Object.values(activeFilters).some(value => {
      if (value === undefined || value === null || value === '') return false;
      if (typeof value === 'object') {
        if (Array.isArray(value)) return value.length > 0;
        return Object.values(value).some(v => v !== undefined && v !== null && v !== '');
      }
      // For boolean values, both true and false are considered active filters
      if (typeof value === 'boolean') return true;
      return true;
    });
  };

  return (
    <Box sx={{ mb: 1, p: 1 }}>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Active Filters Display */}
        {hasActiveFilters() && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, flexGrow: 1 }}>
            {renderActiveFilterNames().map((filter, index) => (
              <Chip
                key={index}
                label={filter.label}
                size='small'
                color='primary'
                variant='outlined'
                onDelete={filter.onDelete}
              />
            ))}
          </Box>
        )}

        <Button
          variant='outlined'
          color='primary'
          onClick={onOpenFilter}
          size='large'
          startIcon={<FilterListIcon />}
        >
          {t('Dishes.Filter', 'Filter')}
        </Button>
      </Box>
    </Box>
  );
};
