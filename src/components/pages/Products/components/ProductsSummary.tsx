import React from 'react';
import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface ProductsSummaryProps {
  searchTerm: string;
  filteredProductsCount: number;
  totalProducts: number;
}

export const ProductsSummary: React.FC<ProductsSummaryProps> = ({
  searchTerm,
  filteredProductsCount,
  totalProducts,
}) => {
  const { t } = useTranslation();

  return (
    <Typography variant='body1' className='products-subtitle'>
      {searchTerm
        ? `${t('Products.Filtered_products', 'Filtered Products')}: ${filteredProductsCount}`
        : `${t('Products.Total_products')}: ${totalProducts}`}
    </Typography>
  );
};
