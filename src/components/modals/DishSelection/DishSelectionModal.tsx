import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Typography,
  Box,
  Avatar,
  Chip,
  TextField,
  InputAdornment,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemButton,
  Divider,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import { useTranslation } from 'react-i18next';

import { getDishesAction } from '~/store/dishes';
import { IReduxStore, AppDispatch } from '~/store/store';
import { IDish, EDishType } from '~/types/IDish';
import { CommonDialog } from '../CommonDialog';
import './dishSelectionModal.scss';
import { addCacheBustingToBucketImage } from '~/utils/imageUtils';

interface DishSelectionModalProps {
  open: boolean;
  onClose: () => void;
  onDishSelect: (dish: IDish) => void;
  targetCategoryId?: string;
  targetSubcategoryId?: string;
  mode?: 'copy' | 'add-existing'; // Add mode to distinguish between use cases
}

const DishSelectionModal: React.FC<DishSelectionModalProps> = ({
  open,
  onClose,
  onDishSelect,
  targetCategoryId,
  targetSubcategoryId,
  mode = 'copy', // Default to copy mode for backward compatibility
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  const dishesState = useSelector((state: IReduxStore) => state.dishes);
  const dishesList = dishesState?.[EDishType.DISH] || [];

  const [searchTerm, setSearchTerm] = useState('');
  const [filteredDishes, setFilteredDishes] = useState<IDish[]>([]);

  useEffect(() => {
    if (open) {
      // Load dishes when modal opens
      dispatch(getDishesAction() as any);
    }
  }, [dispatch, open]);

  useEffect(() => {
    // Filter dishes based on search term
    const filtered = dishesList.filter(
      dish =>
        dish.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dish.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredDishes(filtered);
  }, [dishesList, searchTerm]);

  const handleDishSelect = (dish: IDish) => {
    if (mode === 'add-existing') {
      // For "Add Existing" mode, pass the dish as-is (don't clear ID)
      onDishSelect(dish);
    } else {
      // For "Copy" mode, create a copy with cleared ID
      const dishCopy: IDish = {
        ...dish,
        id: '', // Clear ID so a new one will be generated
      };
      onDishSelect(dishCopy);
    }

    onClose();
  };

  const handleClose = () => {
    setSearchTerm('');
    onClose();
  };

  const title = t('Dishes.SelectExistingDish', 'Select Existing Dish');

  return (
    <CommonDialog
      open={open}
      onClose={handleClose}
      title={title}
      maxWidth='md'
      className='dish-selection-modal'
    >
      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          placeholder={t('Dishes.SearchDishes', 'Search dishes...')}
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <List sx={{ maxHeight: 400, overflow: 'auto' }}>
        {filteredDishes.length === 0 ? (
          <ListItem>
            <ListItemText
              primary={t('Dishes.NoDishesFound', 'No dishes found')}
              secondary={
                searchTerm
                  ? t('Dishes.TryDifferentSearch', 'Try a different search term')
                  : t('Dishes.NoDishesAvailable', 'No dishes available')
              }
            />
          </ListItem>
        ) : (
          filteredDishes.map((dish, index) => (
            <React.Fragment key={dish.id}>
              <ListItem disablePadding>
                <ListItemButton onClick={() => handleDishSelect(dish)}>
                  <ListItemAvatar>
                    <Avatar
                      src={addCacheBustingToBucketImage(dish.thumbnail || dish.image)}
                      alt={dish.name}
                    >
                      <RestaurantIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={dish.name}
                    secondary={
                      <Box>
                        <Typography variant='body2' color='text.secondary'>
                          {dish.description}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                          {dish.difficulty && (
                            <Chip
                              label={dish.difficulty}
                              size='small'
                              color={
                                dish.difficulty === 'Easy'
                                  ? 'success'
                                  : dish.difficulty === 'Medium'
                                    ? 'warning'
                                    : 'error'
                              }
                            />
                          )}
                        </Box>
                      </Box>
                    }
                  />
                </ListItemButton>
              </ListItem>
              {index < filteredDishes.length - 1 && <Divider />}
            </React.Fragment>
          ))
        )}
      </List>
    </CommonDialog>
  );
};

export default DishSelectionModal;
