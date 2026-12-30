import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  IconButton,
  Button,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import { CommonDialogProps } from './types';

export const CommonDialog: React.FC<CommonDialogProps> = ({
  open,
  onClose,
  title,
  maxWidth = 'sm',
  fullWidth = true,
  children,
  actions,
  renderActions,
  className,
  modalType,
  fixedClose = false,
}) => {
  const { t } = useTranslation();

  const handleCancel = () => {
    onClose();
  };

  const getDefaultActions = (): CommonDialogProps['actions'] => {
    switch (modalType) {
      case 'category-edit':
        return [
          { label: t('common.Cancel', 'Cancel'), onClick: handleCancel },
          {
            label: t('common.Save', 'Save'),
            type: 'submit',
            form: 'category-form',
          },
        ];

      case 'category-add':
        return [
          { label: t('common.Cancel', 'Cancel'), onClick: handleCancel },
          {
            label: t('common.Save', 'Save'),
            type: 'submit',
            form: 'category-form',
          },
        ];

      case 'generic-category-edit':
        return [
          { label: t('common.Cancel', 'Cancel'), onClick: handleCancel },
          {
            label: t('common.Save', 'Save'),
            type: 'submit',
            form: 'generic-category-form',
          },
        ];

      case 'product-selection':
        // ProductSelectionModal handles its own actions, so return undefined
        return undefined;

      case 'generic-category-form':
        return [
          { label: t('common.Cancel', 'Cancel'), onClick: handleCancel },
          {
            label: t('common.Add', 'Add'),
            type: 'submit',
            form: 'generic-category-form',
          },
        ];

      default:
        return [
          { label: t('common.Cancel', 'Cancel'), onClick: handleCancel },
          {
            label: t('common.Add', 'Add'),
            type: 'submit',
            form: 'generic-category-form',
          },
        ];
    }
  };

  const renderDialogActions = () => {
    if (renderActions) {
      return renderActions;
    }

    const defaultActions = getDefaultActions();
    const actionsToRender = actions && actions.length > 0 ? actions : defaultActions;

    if (!actionsToRender || actionsToRender.length === 0) {
      return null;
    }

    return actionsToRender.map(
      (action: NonNullable<CommonDialogProps['actions']>[0], index: number) => (
        <Button
          key={index}
          onClick={action.onClick}
          type={action.type}
          form={action.form}
          variant={index === actionsToRender.length - 1 ? 'contained' : 'outlined'}
          color={index === actionsToRender.length - 1 ? 'primary' : 'inherit'}
        >
          {action.label}
        </Button>
      )
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      className={className}
      sx={
        fixedClose
          ? {
              '& .MuiDialog-paper': {
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              },
            }
          : undefined
      }
    >
      {fixedClose && (
        <IconButton
          aria-label='close'
          onClick={onClose}
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 2,
            color: theme => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      )}
      <DialogTitle sx={fixedClose ? { pr: 6 } : undefined}>
        <Box display='flex' justifyContent='space-between' alignItems='center'>
          <Typography variant='h6'>{title}</Typography>
          {!fixedClose && (
            <IconButton
              aria-label='close'
              onClick={onClose}
              sx={{
                color: theme => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
          )}
        </Box>
      </DialogTitle>

      <DialogContent>{children}</DialogContent>

      {renderDialogActions() && <DialogActions>{renderDialogActions()}</DialogActions>}
    </Dialog>
  );
};
