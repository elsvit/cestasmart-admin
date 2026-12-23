import { Database } from '../types';
import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
  apiPut,
  isNotFound,
} from '~/services/server/http';

type CategoryRow = Database['public']['Tables']['generic_categories']['Row'];
type CategoryInsert = Database['public']['Tables']['generic_categories']['Insert'];
type CategoryUpdate = Database['public']['Tables']['generic_categories']['Update'];
type ProductRow = Database['public']['Tables']['generic_products']['Row'];
type ProductInsert = Database['public']['Tables']['generic_products']['Insert'];
type ProductUpdate = Database['public']['Tables']['generic_products']['Update'];
type MatchingRow = Database['public']['Tables']['generic_product_matching']['Row'];
type MatchingInsert = Database['public']['Tables']['generic_product_matching']['Insert'];
type MatchingUpdate = Database['public']['Tables']['generic_product_matching']['Update'];
type LinkRow = Database['public']['Tables']['generic_category_products']['Row'];
type LinkInsert = Database['public']['Tables']['generic_category_products']['Insert'];

export class ServerGenericProductsService {
  async getCategories(): Promise<CategoryRow[]> {
    return apiGet<CategoryRow[]>('/api/generic/categories', 20, 60000);
  }

  async getCategoryById(id: string): Promise<CategoryRow | null> {
    try {
      return await apiGet<CategoryRow>(`/api/generic/categories/${id}`, 20, 60000);
    } catch (error) {
      if (isNotFound(error)) {
        return null;
      }
      throw error;
    }
  }

  async createCategory(data: CategoryInsert): Promise<CategoryRow> {
    return apiPost<CategoryRow>('/api/generic/categories', data);
  }

  async updateCategory(id: string, data: CategoryUpdate): Promise<CategoryRow> {
    return apiPatch<CategoryRow>(`/api/generic/categories/${id}`, data);
  }

  async deleteCategory(id: string): Promise<void> {
    await apiDelete(`/api/generic/categories/${id}`);
  }

  async getProducts(): Promise<ProductRow[]> {
    return apiGet<ProductRow[]>('/api/generic/products', 20, 60000);
  }

  async getProductById(id: string): Promise<ProductRow | null> {
    try {
      return await apiGet<ProductRow>(`/api/generic/products/${id}`, 20, 60000);
    } catch (error) {
      if (isNotFound(error)) {
        return null;
      }
      throw error;
    }
  }

  async createProduct(data: ProductInsert): Promise<ProductRow> {
    return apiPost<ProductRow>('/api/generic/products', data);
  }

  async updateProduct(id: string, data: ProductUpdate): Promise<ProductRow> {
    return apiPatch<ProductRow>(`/api/generic/products/${id}`, data);
  }

  async deleteProduct(id: string): Promise<void> {
    await apiDelete(`/api/generic/products/${id}`);
  }

  async getProductMatching(): Promise<MatchingRow[]> {
    return apiGet<MatchingRow[]>('/api/generic/product-matching', 20, 60000);
  }

  async createProductMatching(data: MatchingInsert): Promise<MatchingRow> {
    return apiPost<MatchingRow>('/api/generic/product-matching', data);
  }

  async deleteProductMatching(
    genericProductId: string,
    seller: string,
    sellerProductId: string,
  ): Promise<void> {
    const params = new URLSearchParams({
      genericProductId,
      seller,
      sellerProductId,
    });
    await apiDelete(`/api/generic/product-matching?${params.toString()}`);
  }

  async updateProductMatching(
    genericProductId: string,
    seller: string,
    sellerProductId: string,
    data: MatchingUpdate,
  ): Promise<MatchingRow> {
    const [result] = await apiPut<MatchingRow[]>('/api/generic/product-matching', [
      {
        ...data,
        generic_product_id: genericProductId,
        seller,
        seller_product_id: sellerProductId,
      },
    ]);
    return result;
  }

  async upsertProductMatching(data: MatchingInsert): Promise<MatchingRow> {
    const [result] = await apiPut<MatchingRow[]>('/api/generic/product-matching', [data]);
    return result;
  }

  async getCategoryProducts(): Promise<LinkRow[]> {
    return apiGet<LinkRow[]>('/api/generic/category-products', 20, 60000);
  }

  async createCategoryProduct(data: LinkInsert): Promise<LinkRow> {
    const [result] = await apiPut<LinkRow[]>('/api/generic/category-products', [data]);
    return result;
  }

  async deleteCategoryProduct(categoryId: string, productId: string): Promise<void> {
    await apiDelete(`/api/generic/category-products/${categoryId}/${productId}`);
  }

  async getProductsByCategory(categoryId: string): Promise<ProductRow[]> {
    const products = await this.getProducts();
    return products.filter(
      product => (product as { category_id?: string | null }).category_id === categoryId,
    );
  }

  async searchProducts(query: string): Promise<ProductRow[]> {
    const needle = query.toLowerCase();
    const products = await this.getProducts();
    return products.filter(product =>
      [product.name, product.description, product.name_en, product.description_en]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(needle)),
    );
  }

  async bulkCreateProducts(products: ProductInsert[]): Promise<ProductRow[]> {
    if (products.length === 0) {
      return [];
    }

    return apiPut<ProductRow[]>('/api/generic/products', products);
  }

  async bulkCreateCategories(categories: CategoryInsert[]): Promise<CategoryRow[]> {
    if (categories.length === 0) {
      return [];
    }

    return apiPut<CategoryRow[]>('/api/generic/categories', categories);
  }
}
