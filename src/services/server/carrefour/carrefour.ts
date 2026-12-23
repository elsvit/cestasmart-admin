import { Database } from '../types';
import { BaseSellerService } from '../base/BaseSellerService';

export class ServerCarrefourService extends BaseSellerService<
  Database['public']['Tables']['carrefour_products']['Row'],
  Database['public']['Tables']['carrefour_categories']['Row']
> {
  private static instance: ServerCarrefourService;

  private constructor() {
    super('carrefour');
  }

  static getInstance(): ServerCarrefourService {
    if (!ServerCarrefourService.instance) {
      ServerCarrefourService.instance = new ServerCarrefourService();
    }
    return ServerCarrefourService.instance;
  }
}
