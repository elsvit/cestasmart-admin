import React from 'react';
import { DishFormModal } from '../DishForm';
import { DishAddModalProps } from './types';

export const DishAddModal: React.FC<DishAddModalProps> = ({ open, onClose, initialDish }) => {
  return <DishFormModal open={open} onClose={onClose} mode='add' dish={initialDish} />;
};
