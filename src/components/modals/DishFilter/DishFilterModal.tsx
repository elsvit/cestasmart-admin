import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Chip,
  FormControlLabel,
  Checkbox,
  Slider,
  Divider,
} from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import { CommonDialog } from '../CommonDialog';
import { MultilineSelect } from '~/components/ui';
import { DishFilterModalProps, DishFilterData } from './types';
import {
  COURSE,
  CUISINE,
  PREPARATION_METHOD,
  DIETARY_CATEGORY,
  MEAL_TIME,
} from '~/constants/dishes';
import { EDishDifficulty } from '~/types/IDish';
import './dishFilterModal.scss';

const DIFFICULTY_OPTIONS = [
  { id: EDishDifficulty.EASY, name: 'Easy' },
  { id: EDishDifficulty.MEDIUM, name: 'Medium' },
  { id: EDishDifficulty.HARD, name: 'Hard' },
];

export const DishFilterModal: React.FC<DishFilterModalProps> = ({
  open,
  onClose,
  onApplyFilters,
  initialFilters = {},
}) => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<DishFilterData>(initialFilters);
  const [tempFilters, setTempFilters] = useState<DishFilterData>(initialFilters);

  useEffect(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  useEffect(() => {
    if (open) {
      setTempFilters(filters);
    }
  }, [open, filters]);

  const handleFilterChange = (key: keyof DishFilterData, value: any) => {
    setTempFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleRangeChange = (
    key: 'prepTimeRange' | 'cookTimeRange' | 'ratingRange',
    type: 'min' | 'max',
    value: number
  ) => {
    setTempFilters(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [type]: value,
      },
    }));
  };

  const handleTagsChange = (tags: string[]) => {
    setTempFilters(prev => ({
      ...prev,
      tags,
    }));
  };

  const handleClearFilters = () => {
    const clearedFilters: DishFilterData = {};
    setTempFilters(clearedFilters);
  };

  const handleApplyFilters = () => {
    setFilters(tempFilters);
    onApplyFilters(tempFilters);
    onClose();
  };

  const handleCancel = () => {
    setTempFilters(filters);
    onClose();
  };

  const hasActiveFilters = (): boolean => {
    return Object.values(tempFilters).some(value => {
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

  const renderActiveFilters = () => {
    const activeFilters: string[] = [];

    if (tempFilters.name) activeFilters.push(`Name: ${tempFilters.name}`);
    if (tempFilters.course && tempFilters.course.length > 0)
      activeFilters.push(
        `Course: ${tempFilters.course.map(c => COURSE.find(course => course.id === c)?.name).join(', ')}`
      );
    if (tempFilters.cuisine && tempFilters.cuisine.length > 0)
      activeFilters.push(
        `Cuisine: ${tempFilters.cuisine.map(c => CUISINE.find(cuisine => cuisine.id === c)?.name).join(', ')}`
      );
    if (tempFilters.preparationMethod && tempFilters.preparationMethod.length > 0)
      activeFilters.push(
        `Method: ${tempFilters.preparationMethod.map(p => PREPARATION_METHOD.find(method => method.id === p)?.name).join(', ')}`
      );
    if (tempFilters.dietaryCategory && tempFilters.dietaryCategory.length > 0)
      activeFilters.push(
        `Diet: ${tempFilters.dietaryCategory.map(d => DIETARY_CATEGORY.find(category => category.id === d)?.name).join(', ')}`
      );
    if (tempFilters.mealTime)
      activeFilters.push(`Meal: ${MEAL_TIME.find(m => m.id === tempFilters.mealTime)?.name}`);
    if (tempFilters.difficulty && tempFilters.difficulty.length > 0)
      activeFilters.push(`Difficulty: ${tempFilters.difficulty.join(', ')}`);
    if (tempFilters.tags && tempFilters.tags.length > 0)
      activeFilters.push(`Tags: ${tempFilters.tags.join(', ')}`);
    if (tempFilters.hasImage) activeFilters.push('Has Image');
    if (tempFilters.hasRecipe) activeFilters.push('Has Recipe');
    if (tempFilters.isDisabled) activeFilters.push('Is Disabled');

    return activeFilters;
  };

  return (
    <CommonDialog
      open={open}
      onClose={onClose}
      title={t('Dishes.FilterDishes', 'Filter Dishes')}
      maxWidth='md'
      className='dish-filter-modal'
      actions={[
        { label: t('common.Cancel', 'Cancel'), onClick: handleCancel },
        { label: t('common.Apply', 'Apply'), onClick: handleApplyFilters },
      ]}
    >
      <Box sx={{ p: 2 }}>
        {/* Active Filters Display */}
        {hasActiveFilters() && (
          <Box sx={{ mb: 3 }}>
            <Typography variant='subtitle2' sx={{ mb: 1 }}>
              {t('Dishes.ActiveFilters', 'Active Filters')}:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {renderActiveFilters().map((filter, index) => (
                <Chip
                  key={index}
                  label={filter}
                  size='small'
                  onDelete={() => {
                    // This would need more complex logic to remove specific filters
                    // For now, just clear all
                    handleClearFilters();
                  }}
                />
              ))}
              <Button
                size='small'
                startIcon={<ClearIcon />}
                onClick={handleClearFilters}
                sx={{ ml: 1 }}
              >
                {t('common.ClearAll', 'Clear All')}
              </Button>
            </Box>
          </Box>
        )}

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3 }}>
          {/* Basic Filters */}
          <Box>
            <TextField
              fullWidth
              label={t('Dishes.Name', 'Name')}
              value={tempFilters.name || ''}
              onChange={e => handleFilterChange('name', e.target.value)}
              placeholder={t('Dishes.SearchByName', 'Search by name...')}
            />
          </Box>

          <Box>
            <MultilineSelect
              options={COURSE}
              value={tempFilters.course || []}
              onChange={(value: string | string[]) => handleFilterChange('course', value)}
              label={t('Dishes.Course', 'Course')}
              multiple={true}
              placeholder={t('Dishes.SelectCourse', 'Select courses...')}
            />
          </Box>

          <Box>
            <MultilineSelect
              options={CUISINE}
              value={tempFilters.cuisine || []}
              onChange={(value: string | string[]) => handleFilterChange('cuisine', value)}
              label={t('Dishes.Cuisine', 'Cuisine')}
              multiple={true}
              placeholder={t('Dishes.SelectCuisine', 'Select cuisines...')}
            />
          </Box>

          <Box>
            <MultilineSelect
              options={PREPARATION_METHOD}
              value={tempFilters.preparationMethod || []}
              onChange={(value: string | string[]) =>
                handleFilterChange('preparationMethod', value)
              }
              label={t('Dishes.PreparationMethod', 'Preparation Method')}
              multiple={true}
              placeholder={t('Dishes.SelectMethod', 'Select methods...')}
            />
          </Box>

          <Box>
            <MultilineSelect
              options={DIETARY_CATEGORY}
              value={tempFilters.dietaryCategory || []}
              onChange={(value: string | string[]) => handleFilterChange('dietaryCategory', value)}
              label={t('Dishes.DietaryCategory', 'Dietary Category')}
              multiple={true}
              placeholder={t('Dishes.SelectDiet', 'Select dietary categories...')}
            />
          </Box>

          <Box>
            <FormControl fullWidth>
              <InputLabel>{t('Dishes.MealTime', 'Meal Time')}</InputLabel>
              <Select
                value={tempFilters.mealTime || ''}
                label={t('Dishes.MealTime', 'Meal Time')}
                onChange={e => handleFilterChange('mealTime', e.target.value)}
              >
                <MenuItem value=''>
                  <em>{t('common.All', 'All')}</em>
                </MenuItem>
                {MEAL_TIME.map(meal => (
                  <MenuItem key={meal.id} value={meal.id}>
                    {meal.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box>
            <MultilineSelect
              options={DIFFICULTY_OPTIONS}
              value={tempFilters.difficulty || []}
              onChange={(value: string | string[]) => handleFilterChange('difficulty', value)}
              label={t('Dishes.Difficulty', 'Difficulty')}
              multiple={true}
              placeholder={t('Dishes.SelectDifficulty', 'Select difficulties...')}
            />
          </Box>

          {/* Time Range Filters */}
          <Box sx={{ gridColumn: '1 / -1' }}>
            <Divider sx={{ my: 2 }}>
              <Typography variant='subtitle2' color='text.secondary'>
                {t('Dishes.TimeRanges', 'Time Ranges')}
              </Typography>
            </Divider>
          </Box>

          <Box>
            <Typography variant='subtitle2' gutterBottom>
              {t('Dishes.PrepTime', 'Prep Time')} (minutes)
            </Typography>
            <Box sx={{ px: 2 }}>
              <Slider
                value={[tempFilters.prepTimeRange?.min || 0, tempFilters.prepTimeRange?.max || 120]}
                onChange={(_, value) => {
                  const [min, max] = value as number[];
                  handleRangeChange('prepTimeRange', 'min', min);
                  handleRangeChange('prepTimeRange', 'max', max);
                }}
                valueLabelDisplay='auto'
                min={0}
                max={120}
                step={5}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <TextField
                size='small'
                label={t('common.Min', 'Min')}
                type='number'
                value={tempFilters.prepTimeRange?.min || ''}
                onChange={e =>
                  handleRangeChange('prepTimeRange', 'min', Number(e.target.value) || 0)
                }
                sx={{ width: '50%' }}
              />
              <TextField
                size='small'
                label={t('common.Max', 'Max')}
                type='number'
                value={tempFilters.prepTimeRange?.max || ''}
                onChange={e =>
                  handleRangeChange('prepTimeRange', 'max', Number(e.target.value) || 120)
                }
                sx={{ width: '50%' }}
              />
            </Box>
          </Box>

          <Box>
            <Typography variant='subtitle2' gutterBottom>
              {t('Dishes.CookTime', 'Cook Time')} (minutes)
            </Typography>
            <Box sx={{ px: 2 }}>
              <Slider
                value={[tempFilters.cookTimeRange?.min || 0, tempFilters.cookTimeRange?.max || 180]}
                onChange={(_, value) => {
                  const [min, max] = value as number[];
                  handleRangeChange('cookTimeRange', 'min', min);
                  handleRangeChange('cookTimeRange', 'max', max);
                }}
                valueLabelDisplay='auto'
                min={0}
                max={180}
                step={5}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <TextField
                size='small'
                label={t('common.Min', 'Min')}
                type='number'
                value={tempFilters.cookTimeRange?.min || ''}
                onChange={e =>
                  handleRangeChange('cookTimeRange', 'min', Number(e.target.value) || 0)
                }
                sx={{ width: '50%' }}
              />
              <TextField
                size='small'
                label={t('common.Max', 'Max')}
                type='number'
                value={tempFilters.cookTimeRange?.max || ''}
                onChange={e =>
                  handleRangeChange('cookTimeRange', 'max', Number(e.target.value) || 180)
                }
                sx={{ width: '50%' }}
              />
            </Box>
          </Box>

          {/* Rating Filter */}
          <Box>
            <Typography variant='subtitle2' gutterBottom>
              {t('Dishes.Rating', 'Rating')}
            </Typography>
            <Box sx={{ px: 2 }}>
              <Slider
                value={[tempFilters.ratingRange?.min || 0, tempFilters.ratingRange?.max || 5]}
                onChange={(_, value) => {
                  const [min, max] = value as number[];
                  handleRangeChange('ratingRange', 'min', min);
                  handleRangeChange('ratingRange', 'max', max);
                }}
                valueLabelDisplay='auto'
                min={0}
                max={5}
                step={0.5}
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <TextField
                size='small'
                label={t('common.Min', 'Min')}
                type='number'
                value={tempFilters.ratingRange?.min || ''}
                onChange={e => handleRangeChange('ratingRange', 'min', Number(e.target.value) || 0)}
                sx={{ width: '50%' }}
              />
              <TextField
                size='small'
                label={t('common.Max', 'Max')}
                type='number'
                value={tempFilters.ratingRange?.max || ''}
                onChange={e => handleRangeChange('ratingRange', 'max', Number(e.target.value) || 5)}
                sx={{ width: '50%' }}
              />
            </Box>
          </Box>

          {/* Tags Filter */}
          <Box>
            <TextField
              fullWidth
              label={t('Dishes.Tags', 'Tags')}
              value={tempFilters.tags?.join(', ') || ''}
              onChange={e => {
                const tags = e.target.value
                  .split(',')
                  .map(tag => tag.trim())
                  .filter(tag => tag);
                handleTagsChange(tags);
              }}
              placeholder={t('Dishes.TagsPlaceholder', 'Enter tags separated by commas...')}
              helperText={t('Dishes.TagsHelper', 'Separate multiple tags with commas')}
            />
          </Box>

          {/* Boolean Filters */}
          <Box sx={{ gridColumn: '1 / -1' }}>
            <Divider sx={{ my: 2 }}>
              <Typography variant='subtitle2' color='text.secondary'>
                {t('Dishes.AdditionalFilters', 'Additional Filters')}
              </Typography>
            </Divider>
          </Box>
        </Box>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 2,
          }}
        >
          <FormControlLabel
            control={
              <Checkbox
                checked={tempFilters.hasImage || false}
                onChange={e => handleFilterChange('hasImage', e.target.checked)}
              />
            }
            label={t('Dishes.HasImage', 'Has Image')}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={tempFilters.hasRecipe || false}
                onChange={e => handleFilterChange('hasRecipe', e.target.checked)}
              />
            }
            label={t('Dishes.HasRecipe', 'Has Recipe')}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={tempFilters.isDisabled || false}
                onChange={e => handleFilterChange('isDisabled', e.target.checked)}
              />
            }
            label={'Is Disabled'}
          />
        </Box>
      </Box>
    </CommonDialog>
  );
};
