import React from 'react';
import { useSelector } from 'react-redux';
import { TreeItem, SimpleTreeView } from '@mui/x-tree-view';
import { Box, CircularProgress, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  IProductCategory,
  ESeller,
  ICategoryAdd,
  ICategoryRefresh,
  ICategoryEdit,
  ICategoryProductAdd,
  IProductEdit,
  IProductCopy,
  IProductRemove,
  ICategoryProductCopy,
  IProduct,
} from '~/types/IProduct';
import { useTranslation } from 'react-i18next';
import SellerTreeItem from '../SellerTreeItem';
import CategoryTreeItem from '../CategoryTreeItem';
import ProductLabel from '../ProductLabel';
import './productTreeView.scss';
import {
  selectMercadonaProducts,
  selectCarrefourProducts,
  selectAnotherSellerProducts,
} from '~/store/products/selectors';

// Configuration interface for each seller
export interface ISellerConfig {
  seller: ESeller;
  Icon: React.ComponentType<any>; // Changed from React.ReactNode to React.ComponentType<any>
  name: string;
  categories: IProductCategory[];
  isLoading?: boolean;
  hasAddProduct?: boolean;
  hasRefresh?: boolean;
  hasCopyProduct?: boolean;
  hasAddCategory?: boolean;
  hasUpdateCategory?: boolean;
  hasRemoveProduct?: boolean;
  hasExpandedProductEdit?: boolean;
  getProducts?: () => void;
  labelGetProducts?: string;
  uploadToServer?: () => void;
  labelUploadToServer?: string;
  updatePrices?: () => void;
  labelUpdatePrices?: string;
}

interface ProductTreeViewProps {
  searchTerm: string;
  searchFilter: 'all' | 'name' | 'brand' | 'packaging';
  selectedSellerFilter: ESeller | 'all';
  sellers: ISellerConfig[];
  isLoading: boolean;
  categoryId?: string;
  subcategoryId?: string;
  onCategoryRefresh?: (params: ICategoryRefresh) => void; // for categories which could downloaded with products
  onCategoryAdd?: (params: ICategoryAdd) => void;
  onCategoryEdit?: (params: ICategoryEdit) => void;
  onCategoryProductAdd?: (params: ICategoryProductAdd) => void;
  onCategoryProductCopy?: (params: ICategoryProductCopy) => void; // in category row
  onProductEdit?: (params: IProductEdit) => void;
  onExpandedProductEdit?: (params: IProductEdit) => void;
  onProductCopy?: (params: IProductCopy) => void; // in product row, when copy product fields to another one
  onProductRemove?: (params: IProductRemove) => void;
  selectedProducts?: Array<{ productId: string; seller: ESeller }>;
  onProductSelect?: (productId: string, seller: ESeller) => void;
  updatePrices?: () => void;
  labelUpdatePrices?: string;
}

const MAX_TREE_LEVEL = 2; // 0 - sellers, 1 - categories, 2 - subcategories

const ProductTreeView: React.FC<ProductTreeViewProps> = ({
  sellers,
  isLoading,
  onCategoryRefresh,
  onCategoryAdd,
  onCategoryEdit,
  onCategoryProductAdd,
  onCategoryProductCopy,
  onProductEdit,
  onExpandedProductEdit,
  onProductCopy,
  onProductRemove,
  selectedProducts = [],
  onProductSelect,
  searchTerm,
  searchFilter,
  selectedSellerFilter,
  updatePrices,
}) => {
  const { t } = useTranslation();

  // Get products from store to filter them - use selectors like ProductSelectionModal
  const mercadonaProductsList = useSelector(selectMercadonaProducts) || [];
  const carrefourProductsList = useSelector(selectCarrefourProducts) || [];
  const anotherSellerProductsList = useSelector(selectAnotherSellerProducts) || [];

  // Filter products based on search criteria
  const getFilteredProductIds = (productIds: string[], seller: ESeller): string[] => {
    if (!searchTerm.trim()) {
      return productIds;
    }

    let productsList: IProduct[] = [];
    switch (seller) {
      case ESeller.MERCADONA:
        productsList = mercadonaProductsList;
        break;
      case ESeller.CARREFOUR:
        productsList = carrefourProductsList;
        break;
      case ESeller.ANOTHER_SELLER:
        productsList = anotherSellerProductsList;
        break;
      default:
        return productIds;
    }

    const searchLower = searchTerm.toLowerCase();

    return productIds.filter(productId => {
      const product = productsList.find(p => String(p.id) === String(productId));
      if (!product) return false;

      switch (searchFilter) {
        case 'name':
          return product.name.toLowerCase().includes(searchLower);
        case 'brand':
          return product.brand?.toLowerCase().includes(searchLower) || false;
        case 'packaging':
          return product.packaging?.toLowerCase().includes(searchLower) || false;
        case 'all':
        default:
          return (
            product.name.toLowerCase().includes(searchLower) ||
            product.brand?.toLowerCase().includes(searchLower) ||
            product.packaging?.toLowerCase().includes(searchLower) ||
            product.sizeFormat?.toLowerCase().includes(searchLower) ||
            false
          );
      }
    });
  };

  // Filter categories to only show those with matching products
  const getFilteredCategories = (
    categories: IProductCategory[],
    seller: ESeller
  ): IProductCategory[] => {
    return categories.filter(category => {
      // Get products for this category
      const categoryProductIds = category.productIds || [];
      const filteredProductIds = getFilteredProductIds(categoryProductIds, seller);

      // Check if category has matching products
      const hasMatchingProducts = filteredProductIds.length > 0;

      // Recursively check subcategories
      const hasMatchingSubcategories =
        category.categories &&
        category.categories.some(subCat => {
          const subCatFiltered = getFilteredCategories([subCat], seller);
          return subCatFiltered.length > 0;
        });

      return hasMatchingProducts || hasMatchingSubcategories;
    });
  };

  const renderCategoriesTreeItems = (
    categories: IProductCategory[],
    level: number = 0,
    seller: ESeller,
    sellerConfig?: ISellerConfig
  ) => {
    // Limit nesting to 3 levels maximum
    if (level > MAX_TREE_LEVEL) {
      return null;
    }

    // Add safety check for categories
    if (!Array.isArray(categories)) {
      return null;
    }

    // Filter categories based on search
    const filteredCategories = getFilteredCategories(categories, seller);

    return filteredCategories.map((category: IProductCategory, index: number) => {
      // Get filtered product IDs for this category
      const filteredProductIds = getFilteredProductIds(category.productIds || [], seller);

      return (
        <CategoryTreeItem
          key={`${category.id?.toString()}/${index}`}
          category={category}
          seller={seller}
          categoryId={level === 2 ? category.id?.toString() : undefined}
          onCategoryRefresh={sellerConfig?.hasRefresh ? onCategoryRefresh : undefined}
          onCategoryAdd={
            sellerConfig?.hasAddCategory
              ? ({ seller, categoryId }) => {
                  onCategoryAdd?.({
                    seller,
                    categoryId,
                  });
                }
              : undefined
          }
          onCategoryEdit={
            sellerConfig?.hasUpdateCategory
              ? ({ seller, categoryId, subcategoryId }) => {
                  onCategoryEdit?.({
                    seller,
                    categoryId,
                    subcategoryId,
                  });
                }
              : undefined
          }
          onCategoryProductAdd={
            sellerConfig?.hasAddProduct
              ? ({ seller, categoryId, subcategoryId }) => {
                  onCategoryProductAdd?.({
                    seller,
                    categoryId,
                    subcategoryId,
                  });
                }
              : undefined
          }
          onCategoryProductCopy={
            sellerConfig?.hasCopyProduct
              ? ({ seller, categoryId, subcategoryId }) => {
                  onCategoryProductCopy?.({
                    seller,
                    categoryId,
                    subcategoryId,
                  });
                }
              : undefined
          }
          index={index}
        >
          {category.categories &&
            category.categories.length > 0 &&
            level < 3 &&
            renderCategoriesTreeItems(category.categories, level + 1, seller, sellerConfig)}
          {filteredProductIds.map((productId, productIndex: number) => (
            <TreeItem
              key={`product-${productId}/${productIndex}`}
              itemId={`product-${productId}/${productIndex}`}
              label={
                <ProductLabel
                  productId={productId}
                  seller={seller || ESeller.ANOTHER_SELLER}
                  onEditClick={
                    onProductEdit
                      ? (productId, seller) => {
                          onProductEdit({
                            seller,
                            categoryId: category.id?.toString() || '',
                            subcategoryId: level > 1 ? category.id?.toString() : undefined,
                            productId: productId.toString(),
                          });
                        }
                      : undefined
                  }
                  onExpandedEditClick={
                    sellerConfig?.hasExpandedProductEdit && onExpandedProductEdit
                      ? (productId, seller) => {
                          onExpandedProductEdit({
                            seller,
                            categoryId: category.id?.toString() || '',
                            subcategoryId: level > 1 ? category.id?.toString() : undefined,
                            productId: productId.toString(),
                          });
                        }
                      : undefined
                  }
                  onCopyClick={
                    sellerConfig?.hasCopyProduct
                      ? (productId, seller) => {
                          onProductCopy?.({
                            seller,
                            productId: productId.toString(),
                          });
                        }
                      : undefined
                  }
                  onRemoveClick={
                    sellerConfig?.hasRemoveProduct
                      ? (productId, seller) => {
                          onProductRemove?.({
                            seller,
                            categoryId: category.id?.toString(),
                            subcategoryId: level > 1 ? category.id?.toString() : undefined,
                            productId: productId.toString(),
                          });
                        }
                      : undefined
                  }
                  isSelected={onProductSelect ? isProductSelected(productId, seller) : undefined}
                  onSelect={
                    onProductSelect
                      ? (productId, seller) => onProductSelect(productId.toString(), seller)
                      : undefined
                  }
                />
              }
            />
          ))}
        </CategoryTreeItem>
      );
    });
  };

  const isProductSelected = (productId: string, seller: ESeller) => {
    return selectedProducts.some(
      sp => sp.productId === productId.toString() && sp.seller === seller
    );
  };

  return (
    <Box className='tree-container'>
      <SimpleTreeView
        slots={{
          expandIcon: ChevronRightIcon,
          collapseIcon: ExpandMoreIcon,
        }}
        defaultExpandedItems={['root']}
        className='products-tree'
      >
        {sellers.map(sellerConfig => {
          // Filter categories for this seller based on search
          const filteredCategories = getFilteredCategories(
            sellerConfig.categories,
            sellerConfig.seller
          );

          // Calculate filtered product count
          const filteredProductsCount = filteredCategories.reduce((total, category) => {
            const countProducts = (cat: IProductCategory): number => {
              const filteredIds = getFilteredProductIds(cat.productIds || [], sellerConfig.seller);
              let count = filteredIds.length;
              if (cat.categories) {
                count += cat.categories.reduce((sum, subCat) => sum + countProducts(subCat), 0);
              }
              return count;
            };
            return total + countProducts(category);
          }, 0);

          return (
            <SellerTreeItem
              key={sellerConfig.seller}
              seller={sellerConfig.seller}
              categories={filteredCategories}
              productsCount={filteredProductsCount}
              Icon={sellerConfig.Icon}
              name={sellerConfig.name}
              onCategoryAddClick={sellerConfig.hasAddCategory ? onCategoryAdd : undefined}
              getProducts={sellerConfig.getProducts}
              labelGetProducts={sellerConfig.labelGetProducts}
              uploadToServer={sellerConfig.uploadToServer}
              labelUploadToServer={sellerConfig.labelUploadToServer}
              searchTerm={searchTerm}
              searchFilter={searchFilter}
              selectedSellerFilter={selectedSellerFilter}
              updatePrices={sellerConfig.updatePrices}
              labelUpdatePrices={sellerConfig.labelUpdatePrices}
            >
              {renderCategoriesTreeItems(filteredCategories, 1, sellerConfig.seller, sellerConfig)}
            </SellerTreeItem>
          );
        })}
      </SimpleTreeView>

      {isLoading && (
        <Box className='tree-loading'>
          <CircularProgress size={24} />
          <Typography variant='body2' className='loading-text'>
            {t('Products.Loading_products')}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default ProductTreeView;
