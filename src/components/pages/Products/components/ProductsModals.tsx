import React from 'react';
import { CategoryAddModal, CategoryEditModal } from '~/components/modals';
import { ProductAddModal } from '~/components/modals';
import { ProductEditModal } from '~/components/modals/ProductEdit/ProductEditModal';
import { ProductSelectionModal } from '~/components/modals';
import {
  GenericCategoryAddModal,
  GenericCategoryEditModal,
  GenericProductAddModal,
  GenericProductEditModal,
} from '~/components/modals';
import { GenericProductJsonImportModal } from '~/components/modals/GenericProductJsonImport';
import { IProduct, ESeller } from '~/types/IProduct';
import { IGenericProduct } from '~/types/IGenericProduct';
import { CopiedProductData } from '../types';
import { CatalogSyncReportModal, MercadonaProductEditModal } from '~/components/modals';
import { ICatalogSyncReport } from '~/store/products/types';

interface ProductsModalsProps {
  // Category modals
  isAddCategoryModalOpen: boolean;
  isEditCategoryModalOpen: boolean;
  selectedSeller: ESeller | null;
  selectedParentCategoryId: string | undefined;
  selectedCategoryId: string | undefined;
  onCloseCategoryAddModal: () => void;
  onCloseEditCategoryModal: () => void;

  // Product modals
  isProductAddModalOpen: boolean;
  isCopyProductModalOpen: boolean;
  isEditModalOpen: boolean;
  isExtendedEditModalOpen: boolean;
  selectedProduct: IProduct | null;
  selectedCategoryIdForProduct: string | undefined;
  copiedProductData: CopiedProductData | undefined;
  onCloseProductAddModal: () => void;
  onCloseCopyProductModal: () => void;
  onCloseEditModal: () => void;
  onProductAddSubmit: (formData: any, seller: ESeller) => void;
  onProductEditSubmit: (formData: any, seller: ESeller) => void;

  // Product selection modal
  isProductSelectionModalOpen: boolean;
  onCloseProductSelectionModal: () => void;
  onProductSelection: (selectedProducts: any) => void;

  // Generic modals
  isGenericCategoryAddModalOpen: boolean;
  isGenericCategoryEditModalOpen: boolean;
  isGenericProductAddModalOpen: boolean;
  isGenericProductEditModalOpen: boolean;
  isGenericProductJsonImportModalOpen: boolean;
  selectedGenericCategoryId: string;
  selectedGenericProductId: string;
  onCloseGenericCategoryAddModal: () => void;
  onCloseGenericCategoryEditModal: () => void;
  onCloseGenericProductAddModal: () => void;
  onCloseGenericProductEditModal: () => void;
  onCloseGenericProductJsonImportModal: () => void;
  findGenericProductById: (productId: string) => IGenericProduct | null;
  catalogSyncReport: ICatalogSyncReport | null;
  catalogSyncProducts: IProduct[];
  isCatalogSyncUploading: boolean;
  onCloseCatalogSyncReport: () => void;
  onToggleCatalogSyncProductDisabled: (productId: string) => void;
  onUploadCatalogSyncToServer: () => void;

  // Expanded edit modal
  // expandedEditData: {
  //   product: IProduct;
  //   seller: ESeller;
  // } | null;
  // onCloseExpandedEditModal: () => void;
}

export const ProductsModals: React.FC<ProductsModalsProps> = ({
  // Category modals
  isAddCategoryModalOpen,
  isEditCategoryModalOpen,
  selectedSeller,
  selectedParentCategoryId,
  selectedCategoryId,
  onCloseCategoryAddModal,
  onCloseEditCategoryModal,

  // Product modals
  isProductAddModalOpen,
  isCopyProductModalOpen,
  isEditModalOpen,
  isExtendedEditModalOpen,

  selectedProduct,
  selectedCategoryIdForProduct,
  copiedProductData,
  onCloseProductAddModal,
  onCloseCopyProductModal,
  onCloseEditModal,
  onProductAddSubmit,
  onProductEditSubmit,

  // Product selection modal
  isProductSelectionModalOpen,
  onCloseProductSelectionModal,
  onProductSelection,

  // Generic modals
  isGenericCategoryAddModalOpen,
  isGenericCategoryEditModalOpen,
  isGenericProductAddModalOpen,
  isGenericProductEditModalOpen,
  isGenericProductJsonImportModalOpen,
  selectedGenericCategoryId,
  selectedGenericProductId,
  onCloseGenericCategoryAddModal,
  onCloseGenericCategoryEditModal,
  onCloseGenericProductAddModal,
  onCloseGenericProductEditModal,
  onCloseGenericProductJsonImportModal,
  catalogSyncReport,
  catalogSyncProducts,
  isCatalogSyncUploading,
  onCloseCatalogSyncReport,
  onToggleCatalogSyncProductDisabled,
  onUploadCatalogSyncToServer,
}) => {
  return (
    <>
      {/* Add the add category modal */}
      {selectedSeller && (
        <CategoryAddModal
          open={isAddCategoryModalOpen}
          onClose={onCloseCategoryAddModal}
          seller={selectedSeller}
          parentCategoryId={selectedParentCategoryId}
        />
      )}

      {/* Add the edit category modal */}
      {selectedSeller && selectedCategoryId && (
        <CategoryEditModal
          open={isEditCategoryModalOpen}
          onClose={onCloseEditCategoryModal}
          seller={selectedSeller}
          id={selectedCategoryId}
        />
      )}

      {/* product add modal */}
      {selectedSeller && (
        <ProductAddModal
          open={isProductAddModalOpen}
          onClose={onCloseProductAddModal}
          seller={selectedSeller}
          initialProductData={copiedProductData}
          onSubmit={onProductAddSubmit}
        />
      )}

      {/* copy product add modal */}
      {selectedSeller && copiedProductData && (
        <ProductAddModal
          open={isCopyProductModalOpen}
          onClose={onCloseCopyProductModal}
          seller={selectedSeller}
          initialProductData={copiedProductData}
          onSubmit={onProductAddSubmit}
        />
      )}

      {/* Edit product modal */}
      {selectedProduct?.id && selectedSeller && (
        <ProductEditModal
          open={isEditModalOpen}
          onClose={onCloseEditModal}
          productId={selectedProduct.id}
          seller={selectedSeller}
          onSubmit={onProductEditSubmit}
        />
      )}
      {/* Add the Mercadona expanded edit modal */}
      {selectedProduct?.id && selectedSeller && (
        <MercadonaProductEditModal
          open={isExtendedEditModalOpen}
          onClose={onCloseEditModal}
          productId={selectedProduct.id}
          seller={selectedSeller}
          onSubmit={onProductEditSubmit}
        />
      )}

      <ProductSelectionModal
        open={isProductSelectionModalOpen}
        onClose={onCloseProductSelectionModal}
        onProductSelect={onProductSelection}
      />

      <GenericCategoryAddModal
        open={isGenericCategoryAddModalOpen}
        onClose={onCloseGenericCategoryAddModal}
      />

      {selectedGenericCategoryId && (
        <GenericCategoryEditModal
          open={isGenericCategoryEditModalOpen}
          onClose={onCloseGenericCategoryEditModal}
          categoryId={selectedGenericCategoryId}
        />
      )}

      {selectedGenericCategoryId && (
        <GenericProductAddModal
          open={isGenericProductAddModalOpen}
          onClose={onCloseGenericProductAddModal}
          categoryId={selectedGenericCategoryId}
        />
      )}

      {selectedGenericCategoryId && selectedGenericProductId && (
        <GenericProductEditModal
          open={isGenericProductEditModalOpen}
          onClose={onCloseGenericProductEditModal}
          productId={selectedGenericProductId}
        />
      )}

      <GenericProductJsonImportModal
        open={isGenericProductJsonImportModalOpen}
        onClose={onCloseGenericProductJsonImportModal}
      />

      <CatalogSyncReportModal
        open={Boolean(catalogSyncReport)}
        report={catalogSyncReport}
        products={catalogSyncProducts}
        isUploading={isCatalogSyncUploading}
        onClose={onCloseCatalogSyncReport}
        onToggleDisabled={onToggleCatalogSyncProductDisabled}
        onUploadToServer={onUploadCatalogSyncToServer}
      />
    </>
  );
};
