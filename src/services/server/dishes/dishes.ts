import { Database } from '../types';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, isNotFound } from '~/services/server/http';

type DishRow = Database['public']['Tables']['dishes']['Row'];
type DishInsert = Database['public']['Tables']['dishes']['Insert'];
type DishUpdate = Database['public']['Tables']['dishes']['Update'];
type DishProductRow = Database['public']['Tables']['dish_products']['Row'];
type DishProductInsert = Database['public']['Tables']['dish_products']['Insert'];

export class ServerDishesService {
  async getDishes(): Promise<DishRow[]> {
    return apiGet<DishRow[]>('/api/dishes', 10, 60000);
  }

  async getDishById(id: string): Promise<DishRow | null> {
    try {
      return await apiGet<DishRow>(`/api/dishes/${id}`);
    } catch (error) {
      if (isNotFound(error)) {
        return null;
      }
      throw error;
    }
  }

  async createDish(data: DishInsert): Promise<DishRow> {
    return apiPost<DishRow>('/api/dishes', data);
  }

  async updateDish(id: string, data: DishUpdate): Promise<DishRow> {
    return apiPatch<DishRow>(`/api/dishes/${id}`, data);
  }

  async deleteAllDishProducts(dishId: string): Promise<void> {
    await apiDelete(`/api/dishes/${dishId}/products`);
  }

  async deleteDish(id: string): Promise<void> {
    await apiDelete(`/api/dishes/${id}`);
  }

  async getDishProducts(): Promise<DishProductRow[]> {
    return apiGet<DishProductRow[]>('/api/dish-products', 10, 60000);
  }

  async upsertDishProduct(data: DishProductInsert): Promise<DishProductRow> {
    return apiPost<DishProductRow>('/api/dish-products', data);
  }

  async getDishProductsWithDetails(dishId: string): Promise<any[]> {
    return apiGet<any[]>(`/api/dishes/${dishId}/products`);
  }

  async deleteDishProduct(dishId: string, productId: string, seller: string): Promise<void> {
    const params = new URLSearchParams({ dishId, productId, seller });
    await apiDelete(`/api/dish-products?${params.toString()}`);
  }

  async bulkUpsertDishProducts(dishProducts: DishProductInsert[]): Promise<DishProductRow[]> {
    if (dishProducts.length === 0) {
      return [];
    }

    return apiPut<DishProductRow[]>('/api/dish-products', dishProducts);
  }

  async searchDishes(query: string): Promise<DishRow[]> {
    return apiGet<DishRow[]>(`/api/dishes?q=${encodeURIComponent(query)}`);
  }

  async bulkUpsertDishes(dishes: DishInsert[]): Promise<DishRow[]> {
    if (dishes.length === 0) {
      return [];
    }

    return apiPut<DishRow[]>('/api/dishes', dishes);
  }

  async checkDishesExist(dishIds: string[]): Promise<{ existing: string[]; new: string[] }> {
    if (dishIds.length === 0) {
      return { existing: [], new: [] };
    }

    const dishes = await this.getDishes();
    const existingIds = new Set(dishes.map(dish => dish.id));
    const existing = dishIds.filter(id => existingIds.has(id));
    const fresh = dishIds.filter(id => !existingIds.has(id));

    return { existing, new: fresh };
  }
}
