import React from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import { ESeller, IProduct } from '~/types/IProduct';
import { ICatalogSyncProduct, ICatalogSyncReport } from '~/store/products/types';

interface CatalogSyncReportModalProps {
  open: boolean;
  report: ICatalogSyncReport | null;
  products: IProduct[];
  isUploading: boolean;
  onClose: () => void;
  onToggleDisabled: (productId: string) => void;
  onUploadToServer: () => void;
}

const sellerLabel = (seller: ESeller): string => {
  if (seller === ESeller.MERCADONA) {
    return 'Mercadona';
  }
  if (seller === ESeller.CARREFOUR) {
    return 'Carrefour';
  }
  return seller;
};

const ProductList: React.FC<{
  title: string;
  emptyLabel: string;
  products: ICatalogSyncProduct[];
  liveProducts: IProduct[];
  chipLabel: string;
  chipColor: 'success' | 'warning' | 'info';
  showLastDate?: boolean;
  showDisabledSwitch?: boolean;
  onToggleDisabled?: (productId: string) => void;
}> = ({
  title,
  emptyLabel,
  products,
  liveProducts,
  chipLabel,
  chipColor,
  showLastDate = false,
  showDisabledSwitch = false,
  onToggleDisabled,
}) => (
  <Box sx={{ mb: 3 }}>
    <Typography variant='subtitle1' sx={{ mb: 1, fontWeight: 600 }}>
      {title} ({products.length})
    </Typography>
    {products.length === 0 ? (
      <Typography variant='body2' color='text.secondary'>
        {emptyLabel}
      </Typography>
    ) : (
      <Box sx={{ maxHeight: 280, overflow: 'auto' }}>
        {products.map(product => {
          const liveProduct = liveProducts.find(item => String(item.id) === String(product.id));
          const isDisabled = Boolean(liveProduct?.isDisabled ?? product.isDisabled);
          const lastDate = liveProduct?.date ?? product.date;

          return (
            <Box
              key={product.id}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 2,
                py: 1,
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box>
                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                  {product.name}
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  {product.id}
                  {product.price != null ? ` · ${product.price}` : ''}
                  {!showLastDate && lastDate ? ` · ${lastDate}` : ''}
                </Typography>
                {showLastDate && (
                  <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                    Last date: {lastDate || '—'}
                  </Typography>
                )}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip label={chipLabel} color={chipColor} size='small' variant='outlined' />
                {showDisabledSwitch && onToggleDisabled && (
                  <Tooltip title={isDisabled ? 'Enable product' : 'Disable product'}>
                    <IconButton
                      size='small'
                      color={isDisabled ? 'default' : 'primary'}
                      onClick={() => onToggleDisabled(product.id)}
                      aria-label={isDisabled ? 'Enable product' : 'Disable product'}
                    >
                      {isDisabled ? <ToggleOffIcon /> : <ToggleOnIcon />}
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    )}
  </Box>
);

export const CatalogSyncReportModal: React.FC<CatalogSyncReportModalProps> = ({
  open,
  report,
  products,
  isUploading,
  onClose,
  onToggleDisabled,
  onUploadToServer,
}) => {
  const seller = report ? sellerLabel(report.seller) : '';

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle>{seller} download result</DialogTitle>
      <DialogContent>
        <ProductList
          title='New products'
          emptyLabel='No new products in this download.'
          products={report?.newProducts || []}
          liveProducts={products}
          chipLabel='New'
          chipColor='success'
        />
        <ProductList
          title='Again appeared products'
          emptyLabel='No previously disabled products appeared again.'
          products={report?.againAppearedProducts || []}
          liveProducts={products}
          chipLabel='Again appeared'
          chipColor='info'
          showDisabledSwitch
          onToggleDisabled={onToggleDisabled}
        />
        <ProductList
          title='Products not in this download'
          emptyLabel='Every existing product was in this download.'
          products={report?.missingProducts || []}
          liveProducts={products}
          chipLabel='Missing'
          chipColor='warning'
          showLastDate
          showDisabledSwitch
          onToggleDisabled={onToggleDisabled}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button
          variant='contained'
          startIcon={<CloudUploadIcon />}
          onClick={onUploadToServer}
          disabled={!report || isUploading}
        >
          {isUploading ? 'Uploading...' : 'To Server'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
