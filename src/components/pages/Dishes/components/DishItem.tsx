import React from 'react';
import { TreeItem } from '@mui/x-tree-view';
import { Box, Typography, Chip, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import EditIcon from '@mui/icons-material/Edit';
import { useTranslation } from 'react-i18next';
import { IDish } from '~/types/IDish';
import { DishAvatar } from './DishAvatar';

interface DishItemProps {
  dish: IDish;
  nutrition: {
    calories: number;
    protein: number;
    fat: number;
    carbohydrates: number;
    totalPrice: number;
    weight: number;
  };
  onDeleteDish: (dish: IDish) => void;
  onDuplicateDish: (dish: IDish) => void;
  onEditDish: (dish: IDish) => void;
}

export const DishItem: React.FC<DishItemProps> = ({
  dish,
  nutrition,
  onDeleteDish,
  onDuplicateDish,
  onEditDish,
}) => {
  const { t } = useTranslation();
  const uniqueItemId = `dish-${dish.id}`;

  return (
    <TreeItem
      key={uniqueItemId}
      itemId={uniqueItemId}
      sx={{
        [`& .MuiTreeItem-content`]: {
          padding: '0px',
          marginBottom: '8px',
          borderBottom: '1px solid #e0e0e0',
        },
      }}
      label={
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            opacity: dish.isDisabled ? 0.5 : 1,
            backgroundColor: dish.isDisabled ? '#f0f0f0' : 'transparent',
          }}
        >
          <DishAvatar dish={dish} sx={{ width: 48, height: 48, mr: 1, flexShrink: 0 }} />
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            {/* 1st line: Name */}
            <Typography variant='body2' sx={{ fontWeight: 'medium', mb: 0.5 }}>
              {dish.name}{' '}
              <Chip label={`id: ${dish.id}`} size='small' sx={{ fontSize: '12px', mr: 1 }} />
              {dish.isDisabled && (
                <Chip label='Disabled' size='small' color='error' sx={{ fontSize: '12px' }} />
              )}
            </Typography>

            {/* 2nd line: Kcal + Price + Nutrition + Sellers */}
            <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
              <span
                style={{
                  color: 'var(--mui-palette-primary-main)',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                }}
              >
                {nutrition.calories.toFixed(1)}Kcal
                {nutrition.totalPrice > 0 && ` | €${nutrition.totalPrice.toFixed(2)}`}
                {` | ${+nutrition.weight.toFixed(2)}g`}

              </span>
              {` | P: ${nutrition.protein?.toFixed(2) || '-'}g | C: ${
                nutrition.carbohydrates?.toFixed(2) || '-'
              }g | F: ${nutrition.fat?.toFixed(2) || '-'}g`}
              {dish.tags && dish.tags.length > 0 && <span> | Sellers: {dish.tags.join(', ')}</span>}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              width: '25%',
              overflow: 'scroll-x',
              flexWrap: 'wrap',
            }}
          >
            {!!dish.rating && (
              <Typography variant='caption' sx={{ marginRight: '4px' }}>
                rate:{dish.rating},,
              </Typography>
            )}
            {dish.prepTime && (
              <Typography variant='caption' sx={{ marginRight: '4px' }}>
                prep: {dish.prepTime}min,
              </Typography>
            )}
            {dish.cookTime && (
              <Typography variant='caption' sx={{ marginRight: '4px' }}>
                cook: {dish.cookTime}min,
              </Typography>
            )}

            {dish.cuisine && (
              <Typography variant='caption' sx={{ marginRight: '4px' }}>
                cousine:{dish.cuisine},
              </Typography>
            )}
            {dish.course && (
              <Typography variant='caption' sx={{ marginRight: '4px' }}>
                {dish.course},
              </Typography>
            )}
            {dish.difficulty && (
              <Typography variant='caption' sx={{ marginRight: '4px' }}>
                {`difficulty:${dish.difficulty},`}
              </Typography>
            )}
            {dish.dietaryCategory && (
              <Typography variant='caption' sx={{ marginRight: '4px' }}>
                {dish.dietaryCategory},
              </Typography>
            )}
            {dish.mealTime && (
              <Typography variant='caption' sx={{ marginRight: '4px' }}>
                {dish.mealTime},
              </Typography>
            )}
            {dish.preparationMethod && (
              <Typography variant='caption' sx={{ marginRight: '4px' }}>
                {dish.preparationMethod}
              </Typography>
            )}
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', ml: 1 }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <IconButton
                size='small'
                color='error'
                aria-label={t('common.DeleteDish', 'Delete Dish')}
                title={t('common.DeleteDish', 'Delete Dish')}
                onClick={e => {
                  e.stopPropagation();
                  onDeleteDish(dish);
                }}
                sx={{ minWidth: 'auto', p: 0.5 }}
              >
                <DeleteIcon fontSize='small' />
              </IconButton>
              <IconButton
                size='small'
                color='primary'
                aria-label={t('common.Duplicate', 'Duplicate')}
                title={t('common.Duplicate', 'Duplicate')}
                onClick={e => {
                  e.stopPropagation();
                  onDuplicateDish(dish);
                }}
                sx={{ minWidth: 'auto', p: 0.5 }}
              >
                <ContentCopyIcon fontSize='small' />
              </IconButton>
              <IconButton
                size='small'
                color='primary'
                aria-label={t('common.Edit', 'Edit')}
                title={t('common.Edit', 'Edit')}
                onClick={e => {
                  e.stopPropagation();
                  onEditDish(dish);
                }}
                sx={{ minWidth: 'auto', p: 0.5 }}
              >
                <EditIcon fontSize='small' />
              </IconButton>
            </Box>
          </Box>
        </Box>
      }
    />
  );
};
