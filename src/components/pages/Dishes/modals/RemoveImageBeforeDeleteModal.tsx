import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { IDish } from '~/types/IDish';
import { serverService } from '~/services/server';

interface RemoveImageBeforeDeleteModalProps {
  open: boolean;
  dish: IDish | null;
  onClose: () => void;
  onImageRemoved: () => void;
}

export const RemoveImageBeforeDeleteModal: React.FC<RemoveImageBeforeDeleteModalProps> = ({
  open,
  dish,
  onClose,
  onImageRemoved,
}) => {
  const { t } = useTranslation();
  const [isRemoving, setIsRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasImage = dish?.image && dish.image.trim() !== '';
  const hasThumbnail = dish?.thumbnail && dish.thumbnail.trim() !== '';

  const handleRemoveImage = async () => {
    if (!dish) return;

    setIsRemoving(true);
    setError(null);

    try {
      // Remove image from the Bucket and database
      if (hasImage) {
        await serverService.dishes.updateDish(dish.id, {
          name: dish.name, // Required field
          image: '',
        });
      }

      // Remove thumbnail from the Bucket and database
      if (hasThumbnail) {
        await serverService.dishes.updateDish(dish.id, {
          name: dish.name, // Required field
          thumbnail: '',
        });
      }

      // Call the callback to proceed with deletion
      onImageRemoved();
    } catch (err) {
      console.error('Failed to remove image before deletion:', err);
      setError(err instanceof Error ? err.message : 'Failed to remove image');
    } finally {
      setIsRemoving(false);
    }
  };

  const handleClose = () => {
    if (!isRemoving) {
      setError(null);
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby='remove-image-dialog-title'
      aria-describedby='remove-image-dialog-description'
      maxWidth='sm'
      fullWidth
    >
      <DialogTitle id='remove-image-dialog-title'>
        {t('Dishes.RemoveImageBeforeDelete', 'Remove Image Before Deletion')}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <Typography variant='body1' sx={{ mb: 2 }}>
            {t(
              'Dishes.RemoveImageMessage',
              'The dish "{dishName}" has an image that must be removed before deletion. Please remove the image first, then you can delete the dish.',
              { dishName: dish?.name }
            )}
          </Typography>

          {(hasImage || hasThumbnail) && (
            <Alert severity='warning' sx={{ mb: 2 }}>
              <Typography variant='body2'>
                {t(
                  'Dishes.ImageRemovalWarning',
                  'This will remove the image from both the dish properties and the Bucket.'
                )}
              </Typography>
            </Alert>
          )}

          {error && (
            <Alert severity='error' sx={{ mb: 2 }}>
              <Typography variant='body2'>{error}</Typography>
            </Alert>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} variant='outlined' disabled={isRemoving}>
          {t('common.Cancel', 'Cancel')}
        </Button>
        <Button
          onClick={handleRemoveImage}
          variant='contained'
          color='warning'
          disabled={isRemoving || (!hasImage && !hasThumbnail)}
          startIcon={isRemoving ? <CircularProgress size={20} /> : null}
        >
          {isRemoving
            ? t('Dishes.RemovingImage', 'Removing Image...')
            : t('Dishes.RemoveImage', 'Remove Image')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
