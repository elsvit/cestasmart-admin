import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import DishIcon from '@mui/icons-material/RestaurantMenu';
import AddIcon from '@mui/icons-material/Add';
import FilterListIcon from '@mui/icons-material/FilterList';

interface DishesHeaderProps {
  onUploadToServer: () => void;
  onShowAllDishes: () => void;
  onCreateDish: () => void;
  onOpenFilter: () => void;
  isUploading: boolean;
}

export const DishesHeader: React.FC<DishesHeaderProps> = ({
  onUploadToServer,
  onShowAllDishes,
  onCreateDish,
  onOpenFilter,
  isUploading,
}) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
      <Typography variant='h4' component='h1'>
        {t('Dishes.Title', 'Dishes')}
      </Typography>
      <Box sx={{ display: 'flex', gap: 2 }}>
        {/* <Button
          variant='outlined'
          color='primary'
          startIcon={<FilterListIcon />}
          onClick={onOpenFilter}
          size='large'
        >
          {t('Dishes.Filter', 'Filter')}
        </Button> */}

        <Button
          variant='outlined'
          color='primary'
          startIcon={<CloudUploadIcon />}
          onClick={onUploadToServer}
          disabled={isUploading}
          size='large'
        >
          {isUploading ? t('Dishes.Uploading', 'Uploading...') : 'To Server'}
        </Button>

        <Button variant='outlined' startIcon={<DishIcon />} onClick={onShowAllDishes}>
          {t('Dishes.AllDishes', 'All Dishes')}
        </Button>
        <Button variant='contained' startIcon={<AddIcon />} onClick={onCreateDish}>
          {t('Dishes.AddDish', 'Add Dish')}
        </Button>
      </Box>
    </Box>
  );
};
