import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { ProductTreeView } from '~/components/ui';
import { IProduct, IProductCategory, ESeller } from '~/types/IProduct';
import { EPackaging, ESizeFormat } from '~/types/ISizes';
import { CopiedProductData } from './types';
import {
  getCarrefourProductsFromJSONAction,
  IProductsSellerState,
  clearCatalogSyncReportAction,
  updateProductSuccessAction,
  uploadMercadonaProductsToServerAction,
  uploadCarrefourProductsToServerAction,
} from '~/store/products';
import { EProductsTypes } from '~/types/IProduct';
import { AppDispatch } from '~/store/store';
import {
  ProductsHeader,
  SearchSection,
  GenericProductsSection,
  ProductsSummary,
  ProductsModals,
  useProductsState,
  useProductsActions,
  useProductsSearch,
  useProductsSellers,
  useGenericProductsActions,
} from './components';
import './products.scss';
import { uploadGenericProductsToServerAction } from '~/store/genericProducts';
import { IGenericProductCategory, IGenericProduct } from '~/types/IGenericProduct';
import { EGenericProductsTypes } from '~/types/IGenericProduct';
import { nullToUndefinedProduct } from '~/utils/typeHelpers';
import { MercadonaProductEditModal } from '~/components/modals';
import { Alert } from '@mui/material';
import { saveGenericProductsJson } from '~/utils/genericProductsSnapshot';

const countCategoryProducts = (
  categories: IProductCategory[],
  products: IProduct[],
  searchTerm: string,
  searchFilter: 'all' | 'name' | 'brand' | 'packaging'
): number => {
  const searchLower = searchTerm.trim().toLowerCase();
  const productMatches = (productId: string): boolean => {
    if (!searchLower) {
      return true;
    }
    const product = products.find(item => String(item.id) === String(productId));
    if (!product) {
      return false;
    }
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
  };
  const countCategory = (category: IProductCategory): number => {
    const directCount = (category.productIds || []).filter(productMatches).length;
    const childCount = (category.categories || []).reduce(
      (sum, child) => sum + countCategory(child),
      0
    );
    return directCount + childCount;
  };
  return categories.reduce((sum, category) => sum + countCategory(category), 0);
};

const Products: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  // Use custom hooks for state management
  const {
    isLoading,
    genericCategories,
    genericProductsList,
    productsState,
    anotherSellerCategories,
    mercadonaCategories,
    carrefourCategories,
    anotherSellerProductsList,
    mercadonaProductsList,
    carrefourProductsList,
    isUploadGenericProductsToServerLoading,
    isUploadMercadonaProductsToServerLoading,
    isUploadCarrefourProductsToServerLoading,
    lastCatalogSyncReport,
  } = useProductsState();

  const {
    searchTerm,
    debouncedSearchTerm, // Add this
    searchFilter,
    selectedSellerFilter,
    filteredGenericCategories,
    setSearchTerm,
    setSearchFilter,
    setSelectedSellerFilter,
    clearSearch,
  } = useProductsSearch(
    genericCategories,
    genericProductsList,
    mercadonaProductsList,
    carrefourProductsList,
    anotherSellerProductsList
  );

  const { sellersConfig } = useProductsSellers(
    productsState,
    mercadonaCategories,
    carrefourCategories,
    anotherSellerCategories,
    selectedSellerFilter
  );

  // Add this debug log
  console.log('Search params:', { searchTerm, searchFilter });
  console.log('Sellers config:', sellersConfig);

  // Add these debug logs for Carrefour data
  console.log('🔍 Carrefour Debug:');
  console.log('  - carrefourCategories:', carrefourCategories?.length || 0);
  console.log('  - carrefourProductsList:', carrefourProductsList?.length || 0);
  console.log('  - productsState.carrefour:', productsState[ESeller.CARREFOUR]);
  console.log('  - Sample carrefour categories:', carrefourCategories?.slice(0, 2));
  console.log('  - Sample carrefour products:', carrefourProductsList?.slice(0, 2));

  const {
    isGenericCategoryAddModalOpen,
    isGenericCategoryEditModalOpen,
    isGenericProductAddModalOpen,
    isGenericProductEditModalOpen,
    isGenericProductJsonImportModalOpen,
    selectedGenericCategoryId,
    selectedGenericProductId,
    handleAddGenericCategory,
    handleEditGenericCategory,
    handleDeleteGenericCategory,
    handleAddGenericProduct,
    handleGenerateGenericProductsFromJson,
    handleEditGenericProduct,
    handleDeleteGenericProduct,
    handleResetGenericProducts,
    handleCloseGenericCategoryAddModal,
    handleCloseGenericCategoryEditModal,
    handleCloseGenericProductAddModal,
    handleCloseGenericProductEditModal,
    handleCloseGenericProductJsonImportModal,
  } = useGenericProductsActions();

  const {
    handleRefreshCategory,
    handleConvertSizeFormats,
    handleLoadProducts,
    handleProductSubmit,
  } = useProductsActions();

  // Single seller state for all contexts
  const [selectedSeller, setSelectedSeller] = React.useState<ESeller | null>(null);

  // Add state for edit modal
  const [isEditModalOpen, setEditModalOpen] = React.useState(false);
  const [isExtendedEditModalOpen, setExtendedEditModalOpen] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState<IProduct | null>(null);

  // Add state for extended edit modal data
  // const [expandedEditData, setExtendedEditData] = React.useState<{
  //   product: IProduct;
  //   seller: ESeller;
  // } | null>(null);

  // Add state for Mercadona edit modal
  // const [isMercadonaEditModalOpen, setMercadonaEditModalOpen] = React.useState(false);
  // const [selectedMercadonaProduct, setSelectedMercadonaProduct] = React.useState<IProduct | null>(
  //   null
  // );

  // Add state for add category modal
  const [isAddCategoryModalOpen, setCategoryAddModalOpen] = React.useState(false);
  const [selectedParentCategoryId, setSelectedParentCategoryId] = React.useState<
    string | undefined
  >(undefined);

  // Add state for edit category modal
  const [isEditCategoryModalOpen, setEditCategoryModalOpen] = React.useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<string | undefined>(undefined);

  const [selectedCategoryIdForProduct, setSelectedCategoryIdForProduct] = React.useState<
    string | undefined
  >(undefined);

  // Add state for copy product modal
  const [isCopyProductModalOpen, setCopyProductModalOpen] = React.useState(false);
  const [copiedProductData, setCopiedProductData] = React.useState<CopiedProductData | undefined>(
    undefined
  );
  const [selectedCategoryIdForCopy, setSelectedCategoryIdForCopy] = React.useState<
    string | undefined
  >(undefined);
  const [targetSellerForCopy, setTargetSellerForCopy] = React.useState<ESeller | null>(null);

  // Add state for product selection modal
  const [isProductSelectionModalOpen, setProductSelectionModalOpen] = React.useState(false);
  const [selectedProductsForCopy, setSelectedProductsForCopy] = React.useState<
    Array<{ productId: string; seller: ESeller }>
  >([]);
  const [targetCategoryIdForCopy, setTargetCategoryIdForCopy] = React.useState<string | undefined>(
    undefined
  );

  // Add state for product add modal
  const [isProductAddModalOpen, setProductAddModalOpen] = React.useState(false);

  useEffect(() => {
    // Load products when component mounts
    // dispatch(getMercadonaProductsAction() as any);
  }, [dispatch]);

  // Fix the PRODUCT constant reference - use EProductsTypes.PRODUCT instead of ESeller.PRODUCT
  const handleEditProduct = ({ seller, productId }: { seller: ESeller; productId: string }) => {
    const sellerObject: IProductsSellerState = productsState[seller];
    const products = sellerObject[EProductsTypes.PRODUCT];
    const product = products.find((p: any) => p.id === productId);
    if (product) {
      setSelectedProduct(product);
      setSelectedSeller(seller);
      setEditModalOpen(true);
    }
  };

  const handleExpandedProductEdit = ({
    seller,
    productId,
  }: {
    seller: ESeller;
    productId: string;
  }) => {
    const product: IProduct | undefined = productsState[seller][EProductsTypes.PRODUCT].find(
      (p: any) => p.id === productId
    );
    if (product && (seller === ESeller.MERCADONA || seller === ESeller.CARREFOUR)) {
      setSelectedProduct(product);
      setSelectedSeller(seller);
      setExtendedEditModalOpen(true);
      // setExtendedEditData({ product, seller });
    }
  };

  // const handleCloseExpandedEditModal = () => {
  //   setExtendedEditData(null);
  // };

  const handleCloseEditModal = () => {
    if (isExtendedEditModalOpen) {
      setExtendedEditModalOpen(false);
    }
    if (isEditModalOpen) {
      setEditModalOpen(false);
    }
    setSelectedProduct(null);
    setSelectedSeller(null);
  };

  const handleAddCategory = ({ seller, categoryId }: { seller: ESeller; categoryId?: string }) => {
    setSelectedSeller(seller);
    setSelectedParentCategoryId(categoryId);
    setCategoryAddModalOpen(true);
  };

  const handleEditCategory = ({ seller, categoryId }: { seller: ESeller; categoryId: string }) => {
    setSelectedSeller(seller);
    setSelectedCategoryId(categoryId);
    setEditCategoryModalOpen(true);
  };

  const handleCloseCategoryAddModal = () => {
    setCategoryAddModalOpen(false);
    setSelectedSeller(null);
    setSelectedParentCategoryId(undefined);
  };

  const handleCloseEditCategoryModal = () => {
    setEditCategoryModalOpen(false);
    setSelectedSeller(null);
    setSelectedCategoryId(undefined);
  };

  const handleCloseProductAddModal = () => {
    setProductAddModalOpen(false);
    setSelectedSeller(null);
    setSelectedCategoryIdForProduct(undefined);
  };

  const handleAddProductFromCategory = ({
    seller,
    categoryId,
  }: {
    seller: ESeller;
    categoryId: string;
  }) => {
    setSelectedSeller(seller);
    setSelectedCategoryIdForProduct(categoryId);
    setProductAddModalOpen(true);
  };

  const handleCopyProduct = ({ seller, categoryId }: { seller: ESeller; categoryId: string }) => {
    setTargetSellerForCopy(seller);
    setTargetCategoryIdForCopy(categoryId);
    setSelectedProductsForCopy([]);
    setProductSelectionModalOpen(true);
  };

  const handleProductSelection = (selectedProducts: any) => {
    const products = Array.isArray(selectedProducts) ? selectedProducts : [selectedProducts];
    const product = products[0];
    if (!product) return;

    const { seller, productId } = product;
    const stateSellerObject: IProductsSellerState = productsState[seller as ESeller];
    const stateProducts = stateSellerObject[EProductsTypes.PRODUCT];
    const foundProduct = stateProducts.find((p: any) => p.id === productId);

    if (!foundProduct) return;

    if (targetCategoryIdForCopy && targetSellerForCopy) {
      const packagingEnum = foundProduct.packaging || EPackaging.PIEZA;
      const sizeFormatEnum = foundProduct.sizeFormat || ESizeFormat.G;

      const productDataToCopy: CopiedProductData = {
        name: `${foundProduct.name} (Copy)`,
        brand: foundProduct.brand || undefined,
        quantity: foundProduct.quantity,
        packaging: packagingEnum as EPackaging,
        sizeFormat: sizeFormatEnum,
        size: foundProduct.size || undefined,
        udSizeFormat: foundProduct.udSizeFormat || undefined,
        udSize: foundProduct.udSize || undefined,
        image: foundProduct.image || undefined,
        thumbnail: foundProduct.thumbnail || undefined,
        price: foundProduct.price || undefined,
        protein: foundProduct.protein || undefined,
        fat: foundProduct.fat || undefined,
        carbohydrates: foundProduct.carbohydrates || undefined,
        calories: foundProduct.calories || undefined,
        salt: foundProduct.salt || undefined,
        sugar: foundProduct.sugar || undefined,
        fiber: foundProduct.fiber || undefined,
        saturatedFat: foundProduct.saturatedFat || undefined,
        monounsaturatedFat: foundProduct.monounsaturatedFat || undefined,
        polyunsaturatedFat: foundProduct.polyunsaturatedFat || undefined,
        cholesterol: foundProduct.cholesterol || undefined,
        sodium: foundProduct.sodium || undefined,
        vitamins: foundProduct.vitamins || [],
        minerals: foundProduct.minerals || [],
        allergens: foundProduct.allergens || [],
        storageConditions: foundProduct.storageConditions || undefined,
      };

      setCopiedProductData(productDataToCopy);
      setSelectedCategoryIdForCopy(targetCategoryIdForCopy);
      setSelectedSeller(targetSellerForCopy);
      setCopyProductModalOpen(true);

      setProductSelectionModalOpen(false);
      setSelectedProductsForCopy([]);
      setTargetCategoryIdForCopy(undefined);
      setTargetSellerForCopy(null);
    }
  };

  const handleCloseProductSelectionModal = () => {
    setProductSelectionModalOpen(false);
    setSelectedProductsForCopy([]);
    setTargetCategoryIdForCopy(undefined);
    setTargetSellerForCopy(null);
  };

  const handleCloseCopyProductModal = () => {
    setCopyProductModalOpen(false);
    setCopiedProductData(undefined);
    setSelectedSeller(null);
    setSelectedCategoryIdForCopy(undefined);
  };

  const handleProductRemove = ({ seller, productId }: { seller: ESeller; productId: string }) => {
    console.log('Remove product:', productId, 'from seller:', seller);
  };

  // Search handlers
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSearchFilterChange = (event: any) => {
    setSearchFilter(event.target.value as 'all' | 'name' | 'brand' | 'packaging');
  };

  const handleSellerFilterChange = (event: any) => {
    setSelectedSellerFilter(event.target.value as ESeller | 'all');
  };

  // Remove the duplicate handleProductSubmit function and rename the local one
  const handleProductSubmitLocal = (
    formData: any,
    seller: ESeller,
    categoryId: string | undefined,
    mode: 'add' | 'edit'
  ) => {
    const result = handleProductSubmit(
      formData,
      seller,
      categoryId,
      mode,
      selectedProduct || undefined
    );

    if (result.success) {
      if (result.mode === 'add') {
        handleCloseProductAddModal();
      } else {
        handleCloseEditModal();
      }
    }
  };

  const handleProductAddSubmit = (formData: any, seller: ESeller) => {
    handleProductSubmitLocal(formData, seller, selectedCategoryIdForProduct, 'add');
  };

  const handleProductEditSubmit = (formData: any, seller: ESeller) => {
    handleProductSubmitLocal(formData, seller, selectedCategoryIdForProduct, 'edit');
  };

  // Helper function to find general product by ID
  const findGenericProductById = (productId: string) => {
    const product = genericProductsList.find(p => p.id === productId);
    return product || null;
  };

  const getCarrefourProductsFromJSON = () => {
    dispatch(getCarrefourProductsFromJSONAction() as any);
  };

  const [isSavingGenericProductsJson, setIsSavingGenericProductsJson] = useState(false);

  const handleSaveGenericProductsJson = async () => {
    setIsSavingGenericProductsJson(true);
    try {
      const savedPath = await saveGenericProductsJson(
        genericCategories,
        genericProductsList,
        productsState,
      );
      window.alert(`Saved ${savedPath}`);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : String(error));
    } finally {
      setIsSavingGenericProductsJson(false);
    }
  };

  const handleUploadGenericProductsToServer = () => {
    dispatch(uploadGenericProductsToServerAction());
  };

  const supermarketProductsCount = useMemo(
    () =>
      countCategoryProducts(mercadonaCategories, mercadonaProductsList, '', searchFilter) +
      countCategoryProducts(carrefourCategories, carrefourProductsList, '', searchFilter) +
      countCategoryProducts(anotherSellerCategories, anotherSellerProductsList, '', searchFilter),
    [
      mercadonaCategories,
      mercadonaProductsList,
      carrefourCategories,
      carrefourProductsList,
      anotherSellerCategories,
      anotherSellerProductsList,
      searchFilter,
    ]
  );
  const filteredProductsCount = useMemo(() => {
    const sellers =
      selectedSellerFilter === 'all'
        ? [
            { categories: mercadonaCategories, products: mercadonaProductsList },
            { categories: carrefourCategories, products: carrefourProductsList },
            { categories: anotherSellerCategories, products: anotherSellerProductsList },
          ]
        : selectedSellerFilter === ESeller.MERCADONA
          ? [{ categories: mercadonaCategories, products: mercadonaProductsList }]
          : selectedSellerFilter === ESeller.CARREFOUR
            ? [{ categories: carrefourCategories, products: carrefourProductsList }]
            : [{ categories: anotherSellerCategories, products: anotherSellerProductsList }];
    return sellers.reduce(
      (sum, seller) =>
        sum +
        countCategoryProducts(seller.categories, seller.products, debouncedSearchTerm, searchFilter),
      0
    );
  }, [
    selectedSellerFilter,
    mercadonaCategories,
    mercadonaProductsList,
    carrefourCategories,
    carrefourProductsList,
    anotherSellerCategories,
    anotherSellerProductsList,
    debouncedSearchTerm,
    searchFilter,
  ]);

  const catalogSyncProducts =
    lastCatalogSyncReport?.seller === ESeller.MERCADONA
      ? mercadonaProductsList
      : lastCatalogSyncReport?.seller === ESeller.CARREFOUR
        ? carrefourProductsList
        : [];

  const isCatalogSyncUploading =
    lastCatalogSyncReport?.seller === ESeller.MERCADONA
      ? Boolean(isUploadMercadonaProductsToServerLoading)
      : lastCatalogSyncReport?.seller === ESeller.CARREFOUR
        ? Boolean(isUploadCarrefourProductsToServerLoading)
        : false;

  const handleToggleCatalogSyncProductDisabled = (productId: string) => {
    if (!lastCatalogSyncReport) {
      return;
    }
    const product = catalogSyncProducts.find(item => String(item.id) === String(productId));
    if (!product) {
      return;
    }
    dispatch(
      updateProductSuccessAction({
        seller: lastCatalogSyncReport.seller,
        product: {
          ...product,
          isDisabled: !product.isDisabled,
        },
      }) as any
    );
  };

  const handleUploadCatalogSyncToServer = () => {
    if (lastCatalogSyncReport?.seller === ESeller.MERCADONA) {
      dispatch(uploadMercadonaProductsToServerAction() as any);
      return;
    }
    if (lastCatalogSyncReport?.seller === ESeller.CARREFOUR) {
      dispatch(uploadCarrefourProductsToServerAction() as any);
    }
  };

  return (
    <div className='products-wrapper'>
      <ProductsHeader
        onConvertSizeFormats={handleConvertSizeFormats}
        onLoadProducts={handleLoadProducts}
        onResetGenericProducts={handleResetGenericProducts}
        isLoading={isLoading}
      />

      <SearchSection
        searchTerm={searchTerm}
        searchFilter={searchFilter}
        selectedSellerFilter={selectedSellerFilter}
        filteredProductsCount={filteredProductsCount}
        totalProducts={supermarketProductsCount}
        onSearchChange={handleSearchChange}
        onSearchFilterChange={handleSearchFilterChange}
        onSellerFilterChange={handleSellerFilterChange}
        onClearSearch={clearSearch}
      />

      <GenericProductsSection
        filteredGenericCategories={filteredGenericCategories}
        genericProductsList={genericProductsList}
        onAddGenericCategory={handleAddGenericCategory}
        onAddGenericProduct={handleAddGenericProduct}
        onEditGenericCategory={handleEditGenericCategory}
        onDeleteGenericCategory={handleDeleteGenericCategory}
        onEditGenericProduct={handleEditGenericProduct}
        onDeleteGenericProduct={handleDeleteGenericProduct}
        onUploadToServer={handleUploadGenericProductsToServer}
        onGenerateFromJson={handleGenerateGenericProductsFromJson}
        onSaveGenericProductsJson={handleSaveGenericProductsJson}
        isUploading={isUploadGenericProductsToServerLoading || false}
        isSavingGenericProductsJson={isSavingGenericProductsJson}
        searchTerm={debouncedSearchTerm}
      />

      <ProductsSummary
        searchTerm={debouncedSearchTerm} // Use debounced search term for filtering
        filteredProductsCount={filteredProductsCount}
        totalProducts={supermarketProductsCount}
      />

      <ProductTreeView
        sellers={sellersConfig}
        isLoading={isLoading}
        onCategoryRefresh={handleRefreshCategory}
        onProductEdit={handleEditProduct}
        onExpandedProductEdit={handleExpandedProductEdit}
        onCategoryAdd={handleAddCategory}
        onCategoryEdit={handleEditCategory}
        onCategoryProductAdd={handleAddProductFromCategory}
        onCategoryProductCopy={handleCopyProduct}
        onProductRemove={handleProductRemove}
        searchTerm={debouncedSearchTerm} // Use debounced search term for filtering
        searchFilter={searchFilter}
        selectedSellerFilter={selectedSellerFilter}
      />

      <ProductsModals
        // Category modals
        isAddCategoryModalOpen={isAddCategoryModalOpen}
        isEditCategoryModalOpen={isEditCategoryModalOpen}
        selectedSeller={selectedSeller}
        selectedParentCategoryId={selectedParentCategoryId}
        selectedCategoryId={selectedCategoryId}
        onCloseCategoryAddModal={handleCloseCategoryAddModal}
        onCloseEditCategoryModal={handleCloseEditCategoryModal}
        // Product modals
        isProductAddModalOpen={isProductAddModalOpen}
        isCopyProductModalOpen={isCopyProductModalOpen}
        isEditModalOpen={isEditModalOpen}
        isExtendedEditModalOpen={isExtendedEditModalOpen}
        // onCloseExpandedEditModal={handleCloseExpandedEditModal}
        selectedProduct={selectedProduct}
        selectedCategoryIdForProduct={selectedCategoryIdForProduct}
        copiedProductData={copiedProductData}
        onCloseProductAddModal={handleCloseProductAddModal}
        onCloseCopyProductModal={handleCloseCopyProductModal}
        onCloseEditModal={handleCloseEditModal}
        onProductAddSubmit={handleProductAddSubmit}
        onProductEditSubmit={handleProductEditSubmit}
        // Product selection modal
        isProductSelectionModalOpen={isProductSelectionModalOpen}
        onCloseProductSelectionModal={handleCloseProductSelectionModal}
        onProductSelection={handleProductSelection}
        // Generic modals
        isGenericCategoryAddModalOpen={isGenericCategoryAddModalOpen}
        isGenericCategoryEditModalOpen={isGenericCategoryEditModalOpen}
        isGenericProductAddModalOpen={isGenericProductAddModalOpen}
        isGenericProductEditModalOpen={isGenericProductEditModalOpen}
        isGenericProductJsonImportModalOpen={isGenericProductJsonImportModalOpen}
        selectedGenericCategoryId={selectedGenericCategoryId}
        selectedGenericProductId={selectedGenericProductId}
        onCloseGenericCategoryAddModal={handleCloseGenericCategoryAddModal}
        onCloseGenericCategoryEditModal={handleCloseGenericCategoryEditModal}
        onCloseGenericProductAddModal={handleCloseGenericProductAddModal}
        onCloseGenericProductEditModal={handleCloseGenericProductEditModal}
        onCloseGenericProductJsonImportModal={handleCloseGenericProductJsonImportModal}
        findGenericProductById={findGenericProductById}
        catalogSyncReport={lastCatalogSyncReport}
        catalogSyncProducts={catalogSyncProducts}
        isCatalogSyncUploading={isCatalogSyncUploading}
        onCloseCatalogSyncReport={() => dispatch(clearCatalogSyncReportAction() as any)}
        onToggleCatalogSyncProductDisabled={handleToggleCatalogSyncProductDisabled}
        onUploadCatalogSyncToServer={handleUploadCatalogSyncToServer}
      />
    </div>
  );
};

export default Products;
