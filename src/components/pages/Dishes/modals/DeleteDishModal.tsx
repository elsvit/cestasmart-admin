import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { IDish } from '~/types/IDish';

interface DeleteDishModalProps {
  open: boolean;
  dish: IDish | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteDishModal: React.FC<DeleteDishModalProps> = ({
  open,
  dish,
  onClose,
  onConfirm,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby='delete-dish-dialog-title'
      aria-describedby='delete-dish-dialog-description'
    >
      <DialogTitle id='delete-dish-dialog-title'>
        {t('Dishes.DeleteDish', 'Delete Dish')}: {dish?.name}
      </DialogTitle>
      <DialogContent>
        <Typography>
          Are you sure you want to delete "{dish?.name}"? This action cannot be undone.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant='outlined'>
          {t('common.Cancel', 'Cancel')}
        </Button>
        <Button onClick={onConfirm} variant='contained' color='error' autoFocus>
          {t('common.DeleteDish', 'Delete Dish')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
