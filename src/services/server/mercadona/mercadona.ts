import { Database } from '../types';
import { BaseSellerService } from '../base/BaseSellerService';

export class ServerMercadonaService extends BaseSellerService<
  Database['public']['Tables']['mercadona_products']['Row'],
  Database['public']['Tables']['mercadona_categories']['Row']
> {
  private static instance: ServerMercadonaService;

  private constructor() {
    super('mercadona');
  }

  static getInstance(): ServerMercadonaService {
    if (!ServerMercadonaService.instance) {
      ServerMercadonaService.instance = new ServerMercadonaService();
    }
    return ServerMercadonaService.instance;
  }
}
