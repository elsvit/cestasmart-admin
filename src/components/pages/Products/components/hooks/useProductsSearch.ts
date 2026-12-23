import { useState, useMemo } from 'react';
import { ESeller } from '~/types/IProduct';
import { IGenericProduct } from '~/types/IGenericProduct';
import { IProduct } from '~/types/IProduct';
import { useDebounce } from '~/utils/debounce';
import { IGenericProductCategory } from '~/types/IGenericProduct';

export const useProductsSearch = (
  genericCategories: any[],
  genericProductsList: IGenericProduct[],
  mercadonaProductsList: IProduct[],
  carrefourProductsList: IProduct[],
  anotherSellerProductsList: IProduct[]
) => {
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFilter, setSearchFilter] = useState<'all' | 'name' | 'brand' | 'packaging'>('all');
  const [selectedSellerFilter, setSelectedSellerFilter] = useState<ESeller | 'all'>('all');

  // Debounce the search term with 300ms delay
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Filter products based on search criteria
  const filteredProducts = useMemo(() => {
    let allProducts = [];

    switch (selectedSellerFilter) {
      case ESeller.ANOTHER_SELLER:
        allProducts = [...anotherSellerProductsList];
        break;
      case ESeller.MERCADONA:
        allProducts = [...mercadonaProductsList];
        break;
      case ESeller.CARREFOUR:
        allProducts = [...carrefourProductsList];
        break;
      case 'all':
      default:
        allProducts = [
          ...genericProductsList,
          ...anotherSellerProductsList,
          ...mercadonaProductsList,
          ...carrefourProductsList,
        ];
        break;
    }

    if (!debouncedSearchTerm.trim()) {
      return allProducts;
    }

    const searchLower = debouncedSearchTerm.toLowerCase();

    return allProducts.filter(product => {
      const isGenericProduct = 'description' in product && !('brand' in product);

      switch (searchFilter) {
        case 'name':
          return product.name.toLowerCase().includes(searchLower);
        case 'brand':
          if (isGenericProduct) return false;
          return (product as IProduct).brand?.toLowerCase().includes(searchLower) || false;
        case 'packaging':
          if (isGenericProduct) return false;
          return (product as IProduct).packaging?.toLowerCase().includes(searchLower) || false;
        case 'all':
        default:
          if (isGenericProduct) {
            const genericProduct = product as IGenericProduct;
            return (
              genericProduct.name.toLowerCase().includes(searchLower) ||
              genericProduct.description?.toLowerCase().includes(searchLower) ||
              false
            );
          } else {
            const regularProduct = product as IProduct;
            return (
              regularProduct.name.toLowerCase().includes(searchLower) ||
              regularProduct.brand?.toLowerCase().includes(searchLower) ||
              regularProduct.packaging?.toLowerCase().includes(searchLower) ||
              regularProduct.sizeFormat?.toLowerCase().includes(searchLower) ||
              false
            );
          }
      }
    });
  }, [
    debouncedSearchTerm, // Use debounced search term
    searchFilter,
    selectedSellerFilter,
    genericProductsList,
    mercadonaProductsList,
    carrefourProductsList,
    anotherSellerProductsList,
  ]);

  // Filter generic categories based on search
  const filteredGenericCategories = useMemo(() => {
    let categories: IGenericProductCategory[] = Array.isArray(genericCategories)
      ? genericCategories
      : [];

    if (!Array.isArray(genericCategories)) {
      return [];
    }

    // Apply search filter if search term exists
    if (debouncedSearchTerm.trim()) {
      categories = categories.filter(category => {
        const categoryMatches = category.name
          .toLowerCase()
          .includes(debouncedSearchTerm.toLowerCase());
        const productMatches = category.genericProductIds?.some(
          (productId: string) =>
            genericProductsList
              .find(p => p.id === productId)
              ?.name.toLowerCase()
              .includes(debouncedSearchTerm.toLowerCase()) ||
            (genericProductsList.find(p => p.id === productId)?.description &&
              genericProductsList
                .find(p => p.id === productId)
                ?.description?.toLowerCase()
                .includes(debouncedSearchTerm.toLowerCase()))
        );
        return categoryMatches || productMatches;
      });
    }

    // Sort a copy so Redux category state is not mutated in place.
    return [...categories].sort((a, b) => {
      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [debouncedSearchTerm, genericCategories, genericProductsList]);

  const clearSearch = () => {
    setSearchTerm('');
    setSearchFilter('all');
    setSelectedSellerFilter('all');
  };

  return {
    searchTerm, // Keep immediate search term for input field
    debouncedSearchTerm, // Add debounced search term for filtering
    searchFilter,
    selectedSellerFilter,
    filteredProducts,
    filteredGenericCategories,
    setSearchTerm,
    setSearchFilter,
    setSelectedSellerFilter,
    clearSearch,
  };
};
