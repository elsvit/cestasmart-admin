import { apiDelete, apiGet, apiPatch, apiPost, apiPut, isNotFound } from '~/services/server/http';

export interface ISellerService<TProduct, TCategory> {
  getProducts(): Promise<TProduct[]>;
  getCategories(): Promise<TCategory[]>;
  getProductById(id: string): Promise<TProduct | null>;
  getCategoryById(id: string): Promise<TCategory | null>;
  createProduct(data: any): Promise<TProduct>;
  createCategory(data: any): Promise<TCategory>;
  updateProduct(id: string, data: any): Promise<TProduct>;
  updateCategory(id: string, data: any): Promise<TCategory>;
  deleteProduct(id: string): Promise<void>;
  deleteCategory(id: string): Promise<void>;
  bulkUpsertCategories(categories: any[]): Promise<any[]>;
  bulkUpsertProducts(products: any[]): Promise<any[]>;
  getCategoryProducts(): Promise<any[]>;
  createCategoryProduct(data: any): Promise<any>;
  bulkCreateCategoryProducts(relationships: any[]): Promise<any[]>;
}

export abstract class BaseSellerService<TProduct, TCategory>
  implements ISellerService<TProduct, TCategory>
{
  protected _productsCache: TProduct[] | null = null;
  protected _categoriesCache: TCategory[] | null = null;
  protected _categoryProductsCache: any[] | null = null;
  protected _productsPromise: Promise<TProduct[]> | null = null;
  protected _categoriesPromise: Promise<TCategory[]> | null = null;
  protected _categoryProductsPromise: Promise<any[]> | null = null;

  constructor(protected seller: string) {}

  async getProducts(): Promise<TProduct[]> {
    if (this._productsCache) {
      return this._productsCache;
    }

    if (this._productsPromise) {
      return this._productsPromise;
    }

    this._productsPromise = this.fetchProducts();

    try {
      const result = await this._productsPromise;
      this._productsCache = result;
      return result;
    } finally {
      this._productsPromise = null;
    }
  }

  async getCategories(): Promise<TCategory[]> {
    if (this._categoriesCache) {
      return this._categoriesCache;
    }

    if (this._categoriesPromise) {
      return this._categoriesPromise;
    }

    this._categoriesPromise = this.fetchCategories();

    try {
      const result = await this._categoriesPromise;
      this._categoriesCache = result;
      return result;
    } finally {
      this._categoriesPromise = null;
    }
  }

  protected fetchProducts(): Promise<TProduct[]> {
    return apiGet<TProduct[]>(`/api/sellers/${this.seller}/products`, 30, 60000);
  }

  protected fetchCategories(): Promise<TCategory[]> {
    return apiGet<TCategory[]>(`/api/sellers/${this.seller}/categories`, 30, 60000);
  }

  protected fetchCategoryProducts(): Promise<any[]> {
    return apiGet<any[]>(`/api/sellers/${this.seller}/category-products`, 30, 60000);
  }

  async getProductById(id: string): Promise<TProduct | null> {
    try {
      return await apiGet<TProduct>(`/api/sellers/${this.seller}/products/${id}`);
    } catch (error) {
      if (isNotFound(error)) {
        return null;
      }
      throw error;
    }
  }

  async getCategoryById(id: string): Promise<TCategory | null> {
    try {
      return await apiGet<TCategory>(`/api/sellers/${this.seller}/categories/${id}`);
    } catch (error) {
      if (isNotFound(error)) {
        return null;
      }
      throw error;
    }
  }

  async createProduct(data: any): Promise<TProduct> {
    const result = await apiPost<TProduct>(`/api/sellers/${this.seller}/products`, data);
    this._productsCache = null;
    return result;
  }

  async createCategory(data: any): Promise<TCategory> {
    const result = await apiPost<TCategory>(`/api/sellers/${this.seller}/categories`, data);
    this._categoriesCache = null;
    return result;
  }

  async updateProduct(id: string, data: any): Promise<TProduct> {
    const result = await apiPatch<TProduct>(`/api/sellers/${this.seller}/products/${id}`, data);
    this._productsCache = null;
    return result;
  }

  async updateCategory(id: string, data: any): Promise<TCategory> {
    const result = await apiPatch<TCategory>(`/api/sellers/${this.seller}/categories/${id}`, data);
    this._categoriesCache = null;
    return result;
  }

  async deleteProduct(id: string): Promise<void> {
    await apiDelete(`/api/sellers/${this.seller}/products/${id}`);
    this._productsCache = null;
  }

  async deleteCategory(id: string): Promise<void> {
    await apiDelete(`/api/sellers/${this.seller}/categories/${id}`);
    this._categoriesCache = null;
  }

  async bulkUpsertCategories(categories: any[]): Promise<any[]> {
    if (categories.length === 0) {
      return [];
    }

    const data = await apiPut<any[]>(`/api/sellers/${this.seller}/categories`, categories);
    this._categoriesCache = null;
    return data || [];
  }

  async bulkUpsertProducts(products: any[]): Promise<any[]> {
    if (products.length === 0) {
      return [];
    }

    const data = await apiPut<any[]>(`/api/sellers/${this.seller}/products`, products);
    this._productsCache = null;
    return data || [];
  }

  async getCategoryProducts(): Promise<any[]> {
    if (this._categoryProductsCache) {
      return this._categoryProductsCache;
    }

    if (this._categoryProductsPromise) {
      return this._categoryProductsPromise;
    }

    this._categoryProductsPromise = this.fetchCategoryProducts();

    try {
      const result = await this._categoryProductsPromise;
      this._categoryProductsCache = result;
      return result;
    } finally {
      this._categoryProductsPromise = null;
    }
  }

  async createCategoryProduct(data: any): Promise<any> {
    const [result] = await apiPut<any[]>(`/api/sellers/${this.seller}/category-products`, [data]);
    this._categoryProductsCache = null;
    return result;
  }

  async bulkCreateCategoryProducts(relationships: any[]): Promise<any[]> {
    return this.bulkUpsertCategoryProducts(relationships);
  }

  async bulkUpsertCategoryProducts(relationships: any[]): Promise<any[]> {
    if (relationships.length === 0) {
      return [];
    }

    const data = await apiPut<any[]>(`/api/sellers/${this.seller}/category-products`, relationships);
    this._categoryProductsCache = null;
    return data || [];
  }

  clearCache(): void {
    this._productsCache = null;
    this._categoriesCache = null;
    this._categoryProductsCache = null;
    this._productsPromise = null;
    this._categoriesPromise = null;
    this._categoryProductsPromise = null;
  }
}
