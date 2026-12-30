import React from 'react';

export type ModalType =
  | 'category-edit'
  | 'category-add'
  | 'generic-category-edit'
  | 'product-selection'
  | 'generic-category-form';

export interface CommonDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  children: React.ReactNode;
  actions?: {
    label: string;
    type?: 'submit' | 'button';
    form?: string;
    onClick?: () => void;
  }[];
  renderActions?: React.ReactNode;
  className?: string;
  modalType?: ModalType;
  fixedClose?: boolean;
}
