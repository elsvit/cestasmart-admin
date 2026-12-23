import { IPricesServer } from '~/utils/priceUtils';
import { apiDelete, apiGet, apiPut, isNotFound } from '~/services/server/http';

export class ServerPricesService {
  private static instance: ServerPricesService;

  private constructor() {}

  static getInstance(): ServerPricesService {
    if (!ServerPricesService.instance) {
      ServerPricesService.instance = new ServerPricesService();
    }
    return ServerPricesService.instance;
  }

  async getPrices(): Promise<IPricesServer[]> {
    return apiGet<IPricesServer[]>('/api/prices');
  }

  async getPricesBySeller(seller: string): Promise<IPricesServer[]> {
    return apiGet<IPricesServer[]>(`/api/prices?seller=${encodeURIComponent(seller)}`);
  }

  async getPriceByDateAndSeller(date: string, seller: string): Promise<IPricesServer | null> {
    try {
      return await apiGet<IPricesServer>(
        `/api/prices/${encodeURIComponent(seller)}/${encodeURIComponent(date)}`,
      );
    } catch (error) {
      if (isNotFound(error)) {
        return null;
      }
      throw error;
    }
  }

  async insertPrice(priceData: Omit<IPricesServer, 'created_at' | 'updated_at'>): Promise<IPricesServer> {
    return this.upsertPrice(priceData);
  }

  async upsertPrice(priceData: Omit<IPricesServer, 'created_at' | 'updated_at'>): Promise<IPricesServer> {
    return apiPut<IPricesServer>('/api/prices', priceData);
  }

  async updatePrice(date: string, seller: string, priceData: Partial<IPricesServer>): Promise<IPricesServer> {
    return apiPut<IPricesServer>('/api/prices', {
      ...priceData,
      date,
      seller,
    });
  }

  async deletePrice(date: string, seller: string): Promise<void> {
    await apiDelete(`/api/prices/${encodeURIComponent(seller)}/${encodeURIComponent(date)}`);
  }
}
