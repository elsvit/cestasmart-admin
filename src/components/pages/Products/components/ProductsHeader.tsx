import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface ProductsHeaderProps {
  onConvertSizeFormats: () => void;
  onLoadProducts: () => void;
  onResetGenericProducts: () => void;
  isLoading: boolean;
}

export const ProductsHeader: React.FC<ProductsHeaderProps> = ({
  onConvertSizeFormats,
  onLoadProducts,
  onResetGenericProducts,
  isLoading,
}) => {
  const { t } = useTranslation();

  return (
    <Box display='flex' justifyContent='space-between' alignItems='center' mb={2}>
      <Typography variant='h4' className='products-title'>
        {t('common.Products')}
      </Typography>
      <Box display='flex' gap={2}>
        {/* <Button
          variant='outlined'
          color='secondary'
          onClick={onConvertSizeFormats}
          disabled={isLoading}
        >
          KG to G
        </Button> */}
        {/* <Button variant='contained' color='primary' onClick={onLoadProducts} disabled={isLoading}>
          {isLoading ? 'Loading...' : 'Load Products'}
        </Button> */}
        {/* <Button variant='outlined' color='secondary' onClick={onResetGenericProducts}>
          Reset General
        </Button> */}
      </Box>
    </Box>
  );
};
