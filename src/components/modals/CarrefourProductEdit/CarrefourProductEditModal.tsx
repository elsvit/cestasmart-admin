import React, { useState, useEffect } from 'react';
import { Box } from '@mui/material';
import { IProduct, ESeller, IProductCategory } from '~/types/IProduct';
import ProductFormModal from '../ProductForm/ProductFormModal';
import './carrefourProductEditModal.scss';
import { CarrefourProductEditModalProps } from './types';

const CarrefourProductEditModal: React.FC<CarrefourProductEditModalProps> = ({
  open,
  onClose,
  seller,
  product,
  onSubmit,
  categories,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<IProduct>(product);
  const productLink = product.productLink;

  // Helper function to find which category a product belongs to
  const findProductCategory = (
    productId: string,
    categories: IProductCategory[]
  ): string | null => {
    for (const category of categories) {
      if (category.productIds?.includes(productId)) {
        return category.id.toString();
      }
      if (category.categories) {
        const found = findProductCategory(productId, category.categories);
        if (found) return found;
      }
    }
    return null;
  };

  useEffect(() => {
    setCurrentProduct(product);
  }, [product]);

  // Add the handleOpenBrowser function here
  const handleOpenBrowser = () => {
    if (productLink) {
      // Calculate window position to open on the right side
      const screenWidth = window.screen.width;
      const screenHeight = window.screen.height;
      const windowWidth = Math.floor(screenWidth * 0.6); // 60% of screen width
      const windowHeight = Math.floor(screenHeight * 0.8); // 80% of screen height
      const left = Math.floor(screenWidth * 0.4); // Position on the right side
      const top = Math.floor((screenHeight - windowHeight) / 2); // Center vertically

      // Window features for positioning on the right
      const windowFeatures = [
        `width=${windowWidth}`,
        `height=${windowHeight}`,
        `left=${left}`,
        `top=${top}`,
        'scrollbars=yes',
        'resizable=yes',
        'toolbar=yes',
        'menubar=yes',
        'location=yes',
        'status=yes',
      ].join(',');

      // Open new browser window on the right side
      const newWindow = window.open(productLink, '_blank', windowFeatures);

      if (newWindow) {
        // Focus the new window
        newWindow.focus();
      } else {
        // Fallback if popup is blocked
        alert('Please allow popups for this site to open the browser window.');
      }
    }
  };

  const renderRightBlockContent = () => {
    console.log('🔍 Original productLink:', productLink);
    console.log('🖼️ Product image:', product.image);

    return (
      <Box
        className='carrefour-product-edit-right-block-container'
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'auto',
          padding: 3,
        }}
        style={{
          backgroundColor: '#f5f5f5',
          flex: 1,
          height: '100%',
          width: '100%',
        }}
      >
        {product.image ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              maxWidth: '400px',
              textAlign: 'center',
            }}
          >
            <img
              src={product.image}
              alt={product.name}
              style={{
                maxWidth: '200px',
                maxHeight: '200px',
                objectFit: 'contain',
                borderRadius: '8px',
                boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
              }}
            />

            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{product.name}</div>

            {product.price && (
              <div style={{ fontSize: '20px', color: '#1976d2', fontWeight: 'bold' }}>
                €{product.price}
              </div>
            )}

            {productLink && (
              <button
                onClick={handleOpenBrowser}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#1976d2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                }}
                onMouseOver={e => {
                  const target = e.target as HTMLElement;
                  target.style.backgroundColor = '#1565c0';
                }}
                onMouseOut={e => {
                  const target = e.target as HTMLElement;
                  target.style.backgroundColor = '#1976d2';
                }}
              >
                Open Browser on Right
              </button>
            )}
          </Box>
        ) : (
          <Box
            className='carrefour-product-edit-no-link'
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 3,
            }}
          >
            <div style={{ fontSize: '18px', color: '#666' }}>No image available</div>
            {productLink && (
              <button
                onClick={handleOpenBrowser}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#1976d2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                Open Browser on Right
              </button>
            )}
          </Box>
        )}
      </Box>
    );
  };

  // Find the category ID for this product
  const categoryId = findProductCategory(currentProduct.id.toString(), categories) || '';

  const handleSubmit = (formData: any, seller: ESeller, categoryId?: string) => {
    // Convert formData back to IProduct format
    const updatedProduct: IProduct = {
      ...currentProduct,
      name: formData.name,
      description: formData.description,
      price: formData.price,
      size: formData.size,
      sizeFormat: formData.sizeFormat,
      // ... other fields ...
    };

    onSubmit(updatedProduct, seller, categoryId);
    onClose();
  };

  return (
    <ProductFormModal
      open={open}
      onClose={onClose}
      seller={seller}
      categoryId={categoryId}
      mode='edit'
      product={currentProduct}
      onSubmit={handleSubmit} // This now matches the expected signature
      showArrowButton={true}
      isArrowLoading={isLoading}
      isRightBlockVisible
      renderRightBlock={renderRightBlockContent()}
      rightBlockType='iframe'
    />
  );
};

export default CarrefourProductEditModal;
