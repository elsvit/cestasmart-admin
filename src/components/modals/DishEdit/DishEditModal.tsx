import React from 'react';
import { DishFormModal } from '~/components/modals/DishForm';
import { DishEditModalProps } from './types';

export const DishEditModal: React.FC<DishEditModalProps> = ({ open, onClose, dish }) => {
  return <DishFormModal open={open} onClose={onClose} mode='edit' dish={dish} />;
};
