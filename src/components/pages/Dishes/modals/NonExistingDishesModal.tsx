import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Card,
  Chip,
  Alert,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

interface NonExistingDish {
  dishId: string;
  categoryName: string;
  subcategoryName: string;
}

interface NonExistingDishesModalProps {
  open: boolean;
  nonExistingDishes: NonExistingDish[];
  onCancel: () => void;
  onConfirm: () => void;
}

export const NonExistingDishesModal: React.FC<NonExistingDishesModalProps> = ({
  open,
  nonExistingDishes,
  onCancel,
  onConfirm,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth='md'
      fullWidth
      aria-labelledby='non-existing-dishes-dialog-title'
    >
      <DialogTitle id='non-existing-dishes-dialog-title'>
        <Typography variant='h6'>
          Remove Non-Existing Dishes ({nonExistingDishes.length})
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ mb: 2 }}>
          The following dish IDs exist in categories but the actual dishes no longer exist. Do you
          want to remove these references from the categories?
        </Typography>

        <Box sx={{ maxHeight: '400px', overflow: 'auto' }}>
          {nonExistingDishes.map((item, index) => (
            <Card key={index} sx={{ mb: 1, p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant='body1' fontWeight='bold'>
                    Dish ID: {item.dishId}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    Category: {item.categoryName} → {item.subcategoryName}
                  </Typography>
                </Box>
                <Chip label='Non-existing' color='error' size='small' variant='outlined' />
              </Box>
            </Card>
          ))}
        </Box>

        <Alert severity='warning' sx={{ mt: 2 }}>
          <Typography variant='body2'>
            This action will remove {nonExistingDishes.length} non-existing dish reference(s) from
            categories. This cannot be undone.
          </Typography>
        </Alert>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} variant='outlined'>
          {t('common.Cancel', 'Cancel')}
        </Button>
        <Button onClick={onConfirm} variant='contained' color='error' autoFocus>
          Remove {nonExistingDishes.length} Reference(s)
        </Button>
      </DialogActions>
    </Dialog>
  );
};
