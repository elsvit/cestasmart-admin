import { ESeller, EProductsTypes, IProductCategory, IProduct } from '~/types/IProduct';

// Import types from the separated types file
import {
  EProductsActions,
  ISetProductsAction,
  IAddProductAction,
  IUpdateProductAction,
  IUpdateCategoryWithProductsAction,
  IUpdateSellerProductsAction,
  IAddCategoryAction,
  IUpdateCategoryAction,
  IProductsState,
  DEFAULT_PRODUCTS,
  ISetCategoryIsNotFoodAction,
  IRemoveProductAction,
} from './types';
import { Reducer, AnyAction } from 'redux';
import { ESizeFormat } from '~/types/ISizes';
import { IProductsSellerState } from './types';

const reducer: Reducer<IProductsState, AnyAction> = (
  state: IProductsState = DEFAULT_PRODUCTS,
  action
): IProductsState => {
  switch (action.type) {
    case EProductsActions.SET_SELLER_PRODUCTS:
      return {
        ...state,
        [(action as ISetProductsAction).payload.seller]: {
          [EProductsTypes.CATEGORY]: (action as ISetProductsAction).payload[
            EProductsTypes.CATEGORY
          ],
          [EProductsTypes.PRODUCT]: (action as ISetProductsAction).payload[EProductsTypes.PRODUCT],
        },
      };

    case EProductsActions.UPDATE_SELLER_PRODUCTS: {
      const {
        seller,
        [EProductsTypes.CATEGORY]: newCategories,
        [EProductsTypes.PRODUCT]: newProducts,
        syncReport,
      } = (action as IUpdateSellerProductsAction).payload;

      // Create completely new objects to ensure redux-persist can serialize properly
      const currentProducts = state[seller]?.[EProductsTypes.PRODUCT] || [];
      const updatedProducts = [...currentProducts];

      // Update existing products or add new ones
      newProducts.forEach(newProduct => {
        const existingIndex = updatedProducts.findIndex(
          p => String(p.id) === String(newProduct.id)
        );
        if (existingIndex >= 0) {
          // Update existing product
          updatedProducts[existingIndex] = { ...newProduct };
        } else {
          // Add new product
          updatedProducts.push({ ...newProduct });
        }
      });

      // Create completely new state object
      const result = {
        ...state,
        [seller]: {
          [EProductsTypes.CATEGORY]: [...newCategories], // Ensure new array
          [EProductsTypes.PRODUCT]: updatedProducts,
        },
        lastCatalogSyncReport: syncReport ?? state.lastCatalogSyncReport ?? null,
      };

      return result;
    }

    case EProductsActions.CLEAR_CATALOG_SYNC_REPORT:
      return {
        ...state,
        lastCatalogSyncReport: null,
      };

    case EProductsActions.UPDATE_CATEGORY_WITH_PRODUCTS: {
      const { seller, category, products } = (action as IUpdateCategoryWithProductsAction).payload;
      const currentState = state[seller];

      // Helper function to update category recursively
      const updateCategoryRecursively = (categories: IProductCategory[]): IProductCategory[] => {
        return categories.map(cat => {
          if (cat.id === category.id) {
            return category;
          }
          if (cat.categories && cat.categories.length > 0) {
            return {
              ...cat,
              categories: updateCategoryRecursively(cat.categories),
            };
          }
          return cat;
        });
      };

      const updatedCategories = updateCategoryRecursively(currentState[EProductsTypes.CATEGORY]);

      // Merge product properties instead of adding new products
      const updatedProducts = currentState[EProductsTypes.PRODUCT].map(existingProduct => {
        const matchingProduct = products?.find(p => p.id === existingProduct.id);
        if (matchingProduct) {
          // Merge properties, keeping existing ones if not provided in the new product
          return { ...existingProduct, ...matchingProduct };
        }
        return existingProduct;
      });

      return {
        ...state,
        [seller]: {
          [EProductsTypes.CATEGORY]: updatedCategories,
          [EProductsTypes.PRODUCT]: updatedProducts,
        },
      };
    }

    case EProductsActions.SET_CATEGORY_IS_NOT_FOOD_SUCCESS: {
      const { seller, categoryId, isNotFood } = (action as ISetCategoryIsNotFoodAction).payload;
      const currentState = state[seller];

      // Helper function to recursively set isNotFood for a category and all its subcategories
      const setCategoryIsNotFoodRecursively = (category: IProductCategory): IProductCategory => {
        const updatedCategory = { ...category, isNotFood };

        if (category.categories && category.categories.length > 0) {
          updatedCategory.categories = category.categories.map(subcategory =>
            setCategoryIsNotFoodRecursively(subcategory)
          );
        }

        return updatedCategory;
      };

      // Helper function to update categories recursively
      const updateCategoriesRecursively = (categories: IProductCategory[]): IProductCategory[] => {
        return categories.map(category => {
          if (category.id.toString() === categoryId) {
            return setCategoryIsNotFoodRecursively(category);
          }
          if (category.categories && category.categories.length > 0) {
            return {
              ...category,
              categories: updateCategoriesRecursively(category.categories),
            };
          }
          return category;
        });
      };

      const updatedCategories = updateCategoriesRecursively(currentState[EProductsTypes.CATEGORY]);

      return {
        ...state,
        [seller]: {
          [EProductsTypes.CATEGORY]: updatedCategories,
          [EProductsTypes.PRODUCT]: currentState[EProductsTypes.PRODUCT],
        },
      };
    }

    case EProductsActions.ADD_CATEGORY_SUCCESS: {
      const { seller, parentCategoryId, name, id } = (action as IAddCategoryAction).payload;
      const currentState = state[seller];

      const newCategory: IProductCategory = {
        id,
        name,
        categories: [],
        productIds: [], // Use productIds instead of products
      };

      if (parentCategoryId) {
        // Helper function to add category to parent recursively
        const addToParentCategory = (categories: IProductCategory[]): IProductCategory[] => {
          return categories.map(category => {
            if (category.id.toString() === parentCategoryId) {
              return {
                ...category,
                categories: category.categories
                  ? [...category.categories, newCategory]
                  : [newCategory],
              };
            }
            if (category.categories && category.categories.length > 0) {
              return {
                ...category,
                categories: addToParentCategory(category.categories),
              };
            }
            return category;
          });
        };

        const updatedCategories = addToParentCategory(currentState[EProductsTypes.CATEGORY]);

        return {
          ...state,
          [seller]: {
            [EProductsTypes.CATEGORY]: updatedCategories,
            [EProductsTypes.PRODUCT]: currentState[EProductsTypes.PRODUCT],
          },
        };
      } else {
        // Add to root level
        return {
          ...state,
          [seller]: {
            [EProductsTypes.CATEGORY]: [...currentState[EProductsTypes.CATEGORY], newCategory],
            [EProductsTypes.PRODUCT]: currentState[EProductsTypes.PRODUCT],
          },
        };
      }
    }

    case EProductsActions.UPDATE_CATEGORY_SUCCESS: {
      const { seller, categoryId, updates } = (action as IUpdateCategoryAction).payload;
      const currentState = state[seller];

      // Helper function to update category recursively
      const updateCategoryRecursively = (categories: IProductCategory[]): IProductCategory[] => {
        return categories.map(category => {
          if (category.id.toString() === categoryId) {
            return { ...category, ...updates };
          }
          if (category.categories && category.categories.length > 0) {
            return {
              ...category,
              categories: updateCategoryRecursively(category.categories),
            };
          }
          return category;
        });
      };

      const updatedCategories = updateCategoryRecursively(currentState[EProductsTypes.CATEGORY]);

      return {
        ...state,
        [seller]: {
          [EProductsTypes.CATEGORY]: updatedCategories,
          [EProductsTypes.PRODUCT]: currentState[EProductsTypes.PRODUCT],
        },
      };
    }

    case EProductsActions.ADD_PRODUCT_SUCCESS: {
      const { seller, product, categoryId } = (action as IAddProductAction).payload;
      const currentState = state[seller];
      const productsData: IProduct[] = currentState[EProductsTypes.PRODUCT];
      const idx = productsData.findIndex(val => val.id === product.id);
      let newProductsData: IProduct[] = [];

      if (idx !== -1) {
        // Update existing product
        newProductsData = [...productsData.slice(0, idx), product, ...productsData.slice(idx + 1)];
      } else {
        // Add new product
        newProductsData = [...productsData, product];
      }

      // Helper function to update a single category recursively
      const updateCategoryRecursively = (category: IProductCategory): IProductCategory => {
        if (category.id.toString() === categoryId) {
          return {
            ...category,
            productIds: [...(category.productIds || []), product.id.toString()], // Use productIds
          };
        }

        if (category.categories && category.categories.length > 0) {
          return {
            ...category,
            categories: category.categories.map(updateCategoryRecursively),
          };
        }

        return category;
      };

      // Apply the recursive update to all categories
      const updatedCategories =
        currentState[EProductsTypes.CATEGORY].map(updateCategoryRecursively);

      return {
        ...state,
        [seller]: {
          [EProductsTypes.CATEGORY]: updatedCategories,
          [EProductsTypes.PRODUCT]: newProductsData,
        },
      };
    }

    case EProductsActions.UPDATE_PRODUCT_SUCCESS: {
      const { seller, product } = (action as IUpdateProductAction).payload;
      const currentState = state[seller];
      // Update products in the main products array
      const updatedProducts = currentState[EProductsTypes.PRODUCT].map(existingProduct => {
        const existingId = existingProduct.id?.toString();
        const newId = product.id?.toString();

        if (existingId === newId) {
          return { ...existingProduct, ...product };
        }
        return existingProduct;
      });

      return {
        ...state,
        [seller]: {
          ...currentState,
          [EProductsTypes.PRODUCT]: updatedProducts,
        },
      };
    }

    case EProductsActions.REMOVE_PRODUCT_SUCCESS: {
      const { seller, id } = (action as IRemoveProductAction).payload;
      const currentState: IProductsSellerState = state[seller as ESeller];

      // Remove product from products array
      const updatedProducts = currentState[EProductsTypes.PRODUCT].filter(
        product => product.id !== id
      );

      // Update categories to remove product references
      const updateCategoryRecursively = (category: IProductCategory): IProductCategory => {
        if (category.productIds && category.productIds.includes(id)) {
          return {
            ...category,
            productIds: category.productIds.filter(productId => productId !== id),
          };
        }
        if (category.categories && category.categories.length > 0) {
          return {
            ...category,
            categories: category.categories.map(updateCategoryRecursively),
          };
        }
        return category;
      };

      const updatedCategories =
        currentState[EProductsTypes.CATEGORY].map(updateCategoryRecursively);

      return {
        ...state,
        [seller]: {
          [EProductsTypes.CATEGORY]: updatedCategories,
          [EProductsTypes.PRODUCT]: updatedProducts,
        },
      };
    }

    case EProductsActions.CONVERT_SIZE_FORMATS: {
      const convertProductSizeFormats = (products: IProduct[]): IProduct[] => {
        return products.map(product => {
          if (product.sizeFormat === ESizeFormat.KG && product.size) {
            // TODO check if this is correct
            return {
              ...product,
              sizeFormat: ESizeFormat.G,
              size: product.size * 1000,
            };
          }
          return product;
        });
      };

      const convertCategoryProducts = (categories: IProductCategory[]): IProductCategory[] => {
        return categories.map(category => ({
          ...category,
          productIds: category.productIds, // Use productIds
          categories: category.categories
            ? convertCategoryProducts(category.categories)
            : undefined,
        }));
      };

      return {
        ...state,
        [ESeller.ANOTHER_SELLER]: {
          [EProductsTypes.CATEGORY]: convertCategoryProducts(
            state[ESeller.ANOTHER_SELLER][EProductsTypes.CATEGORY]
          ),
          [EProductsTypes.PRODUCT]: convertProductSizeFormats(
            state[ESeller.ANOTHER_SELLER][EProductsTypes.PRODUCT]
          ),
        },
        [ESeller.MERCADONA]: {
          [EProductsTypes.CATEGORY]: convertCategoryProducts(
            state[ESeller.MERCADONA][EProductsTypes.CATEGORY]
          ),
          [EProductsTypes.PRODUCT]: convertProductSizeFormats(
            state[ESeller.MERCADONA][EProductsTypes.PRODUCT]
          ),
        },
        [ESeller.CARREFOUR]: {
          // Add this section
          [EProductsTypes.CATEGORY]: convertCategoryProducts(
            state[ESeller.CARREFOUR][EProductsTypes.CATEGORY]
          ),
          [EProductsTypes.PRODUCT]: convertProductSizeFormats(
            state[ESeller.CARREFOUR][EProductsTypes.PRODUCT]
          ),
        },
      };
    }

    case EProductsActions.RESET:
      return DEFAULT_PRODUCTS;

    default:
      return state;
  }
};

export default reducer;
