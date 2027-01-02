import { ESeller, IProduct, IProductCategory } from '~/types/IProduct';
import { ICatalogSyncProduct, ICatalogSyncReport } from '~/store/products/types';

const productKey = (id: string | number) => String(id);

const toSyncProduct = (product: IProduct): ICatalogSyncProduct => ({
  id: productKey(product.id),
  name: product.name,
  price: product.price,
  date: product.date,
  isDisabled: product.isDisabled,
});

const cloneCategory = (category: IProductCategory): IProductCategory => ({
  ...category,
  productIds: [...(category.productIds || [])],
  categories: (category.categories || []).map(cloneCategory),
});

const findCategory = (
  categories: IProductCategory[],
  categoryId: string
): IProductCategory | undefined => {
  for (const category of categories) {
    if (productKey(category.id) === categoryId) {
      return category;
    }
    const nested = findCategory(category.categories || [], categoryId);
    if (nested) {
      return nested;
    }
  }
  return undefined;
};

const findCategoryParentId = (
  categories: IProductCategory[],
  categoryId: string,
  parentId?: string
): string | undefined => {
  for (const category of categories) {
    if (productKey(category.id) === categoryId) {
      return parentId;
    }
    const nested = findCategoryParentId(
      category.categories || [],
      categoryId,
      productKey(category.id)
    );
    if (nested !== undefined) {
      return nested;
    }
  }
  return undefined;
};

const collectCategoryIdsForProduct = (
  categories: IProductCategory[],
  productId: string
): string[] => {
  const ids: string[] = [];
  const walk = (items: IProductCategory[]) => {
    items.forEach(category => {
      if ((category.productIds || []).some(id => productKey(id) === productId)) {
        ids.push(productKey(category.id));
      }
      walk(category.categories || []);
    });
  };
  walk(categories);
  return ids;
};

const restoreIsNotFood = (
  downloadedCategories: IProductCategory[],
  existingCategories: IProductCategory[]
): IProductCategory[] =>
  downloadedCategories.map(category => {
    const existing = findCategory(existingCategories, productKey(category.id));
    return {
      ...category,
      isNotFood: existing?.isNotFood ?? category.isNotFood,
      productIds: [...(category.productIds || [])],
      categories: restoreIsNotFood(category.categories || [], existingCategories),
    };
  });

const addProductToCategory = (
  categories: IProductCategory[],
  categoryId: string,
  productId: string
): boolean => {
  const category = findCategory(categories, categoryId);
  if (!category) {
    return false;
  }
  const productIds = category.productIds || [];
  if (!productIds.some(id => productKey(id) === productId)) {
    category.productIds = [...productIds, productId];
  }
  return true;
};

const cloneCategoryForMissingProducts = (
  category: IProductCategory,
  missingIds: Set<string>
): IProductCategory | null => {
  const productIds = (category.productIds || [])
    .map(productKey)
    .filter(id => missingIds.has(id));
  const nested = (category.categories || [])
    .map(child => cloneCategoryForMissingProducts(child, missingIds))
    .filter((child): child is IProductCategory => child != null);

  if (productIds.length === 0 && nested.length === 0) {
    return null;
  }

  return {
    ...category,
    productIds,
    categories: nested,
  };
};

const mergeMissingProductsIntoCategories = (
  downloadedCategories: IProductCategory[],
  existingCategories: IProductCategory[],
  missingProducts: IProduct[]
): IProductCategory[] => {
  const categories = restoreIsNotFood(downloadedCategories, existingCategories).map(cloneCategory);
  const missingIds = new Set(missingProducts.map(product => productKey(product.id)));
  const unplacedCategoryIds = new Set<string>();

  missingProducts.forEach(product => {
    const productId = productKey(product.id);
    const previousCategoryIds = collectCategoryIdsForProduct(existingCategories, productId);
    let placed = false;

    previousCategoryIds.forEach(categoryId => {
      if (addProductToCategory(categories, categoryId, productId)) {
        placed = true;
      } else {
        unplacedCategoryIds.add(categoryId);
      }
    });

    if (!placed && previousCategoryIds.length === 0) {
      return;
    }
  });

  unplacedCategoryIds.forEach(categoryId => {
    const existingCategory = findCategory(existingCategories, categoryId);
    if (!existingCategory || findCategory(categories, categoryId)) {
      return;
    }
    const leftover = cloneCategoryForMissingProducts(existingCategory, missingIds);
    if (!leftover) {
      return;
    }
    const parentId = findCategoryParentId(existingCategories, categoryId);
    if (parentId) {
      const parent = findCategory(categories, parentId);
      if (parent) {
        parent.categories = [...(parent.categories || []), leftover];
        return;
      }
    }
    categories.push(leftover);
  });

  return categories;
};

export const mergeDownloadedSellerCatalog = ({
  seller,
  existingProducts,
  existingCategories,
  downloadedProducts,
  downloadedCategories,
}: {
  seller: ESeller;
  existingProducts: IProduct[];
  existingCategories: IProductCategory[];
  downloadedProducts: IProduct[];
  downloadedCategories: IProductCategory[];
}): {
  products: IProduct[];
  categories: IProductCategory[];
  syncReport: ICatalogSyncReport;
} => {
  const existingById = new Map(
    existingProducts.map(product => [productKey(product.id), product])
  );
  const uniqueDownloadedProducts: IProduct[] = [];
  const downloadedIds = new Set<string>();
  downloadedProducts.forEach(product => {
    const id = productKey(product.id);
    if (!downloadedIds.has(id)) {
      downloadedIds.add(id);
      uniqueDownloadedProducts.push(product);
    }
  });

  const againAppearedProducts: IProduct[] = [];
  const mergedDownloadedProducts = uniqueDownloadedProducts.map(downloadedProduct => {
    const existingProduct = existingById.get(productKey(downloadedProduct.id));
    if (!existingProduct) {
      return {
        ...downloadedProduct,
        id: productKey(downloadedProduct.id),
      };
    }

    const againAppeared = existingProduct.isDisabled === true;
    const mergedProduct = {
      ...existingProduct,
      price: downloadedProduct.price ?? existingProduct.price,
      pricePerUnit: downloadedProduct.pricePerUnit ?? existingProduct.pricePerUnit,
      date: downloadedProduct.date ?? existingProduct.date,
      isDisabled: againAppeared ? false : existingProduct.isDisabled,
    };

    if (againAppeared) {
      againAppearedProducts.push(mergedProduct);
    }

    return mergedProduct;
  });

  const missingProducts = existingProducts.filter(
    product => !downloadedIds.has(productKey(product.id))
  );
  const newProducts = mergedDownloadedProducts.filter(
    product => !existingById.has(productKey(product.id))
  );

  return {
    products: [...mergedDownloadedProducts, ...missingProducts],
    categories: mergeMissingProductsIntoCategories(
      downloadedCategories,
      existingCategories,
      missingProducts
    ),
    syncReport: {
      seller,
      newProducts: newProducts.map(toSyncProduct),
      missingProducts: missingProducts.map(toSyncProduct),
      againAppearedProducts: againAppearedProducts.map(toSyncProduct),
    },
  };
};
