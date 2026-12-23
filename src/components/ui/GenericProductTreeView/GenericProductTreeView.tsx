import React from 'react';
import { Box, Typography } from '@mui/material';
import { ESeller } from '~/types/IProduct';
import { IGenericProductCategory } from '~/types/IGenericProduct';
import { useTranslation } from 'react-i18next';
import GenericCategoryTreeItem from '../GenericCategoryTreeItem/GenericCategoryTreeItem';
import GenericProductLabel from '../GenericProductLabel/GenericProductLabel';
import './genericProductTreeView.scss';

interface GenericProductTreeViewProps {
  categories: IGenericProductCategory[];
  isLoading: boolean;
  selectedProducts: { productId: string; seller: ESeller }[];
  onProductSelect?: (productId: string, seller: ESeller) => void;
  onProductCopy?: (params: { productId: string; seller: ESeller }) => void;
}

const GenericProductTreeView: React.FC<GenericProductTreeViewProps> = ({
  categories,
  isLoading,
  selectedProducts = [],
  onProductSelect,
  onProductCopy,
}) => {
  const { t } = useTranslation();

  const isProductSelected = (productId: string, seller: ESeller) => {
    return selectedProducts.some(
      sp => sp.productId === productId.toString() && sp.seller === seller
    );
  };

  const renderCategoriesTreeItems = (categories: IGenericProductCategory[], level: number = 0) => {
    if (level > 2) return null; // Limit nesting to 3 levels maximum

    if (!Array.isArray(categories)) return null;

    return categories.map((category: IGenericProductCategory, index: number) => {
      // Get products using productIds
      const categoryProductIds = category.genericProductIds || [];
      // const categoryProductIds = category.productIds || [];

      const hasProducts = categoryProductIds.length > 0; // Use categoryProducts instead of category.products
      const hasSubcategories = category.categories && category.categories.length > 0;
      return (
        <GenericCategoryTreeItem
          key={`${category.id?.toString()}/${index}`}
          category={category}
          level={level}
          hasProducts={!!hasProducts}
          hasSubcategories={!!hasSubcategories}
        >
          {/* Render subcategories */}
          {hasSubcategories &&
            level < 2 &&
            renderCategoriesTreeItems(category.categories!, level + 1)}

          {/* Render products */}
          {hasProducts &&
            categoryProductIds.map(
              (
                productId,
                productIndex: number // Use categoryProducts
              ) => (
                <GenericProductLabel
                  key={`product-${productId}/${productIndex}`}
                  productId={productId}
                  isSelected={isProductSelected(productId, ESeller.ANOTHER_SELLER)}
                  onSelect={
                    onProductSelect
                      ? () => onProductSelect(productId.toString(), ESeller.ANOTHER_SELLER)
                      : undefined
                  }
                  onCopy={
                    onProductCopy
                      ? () =>
                          onProductCopy({
                            productId: productId.toString(),
                            seller: ESeller.ANOTHER_SELLER,
                          })
                      : undefined
                  }
                />
              )
            )}
        </GenericCategoryTreeItem>
      );
    });
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <Typography>{t('common.Loading', 'Loading...')}</Typography>
      </Box>
    );
  }

  if (!categories || categories.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color='text.secondary'>
          {t('Products.NoCategories', 'No categories found.')}
        </Typography>
      </Box>
    );
  }

  return <Box className='generic-product-tree-view'>{renderCategoriesTreeItems(categories)}</Box>;
};

export default GenericProductTreeView;
