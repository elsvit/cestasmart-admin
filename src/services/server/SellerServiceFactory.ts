import { ESeller } from '~/types/IProduct';
import { ServerCarrefourService } from './carrefour/carrefour';
import { ServerMercadonaService } from './mercadona/mercadona';
import { BaseSellerService } from './base/BaseSellerService';

export class SellerServiceFactory {
  static createService(seller: ESeller): BaseSellerService<any, any> {
    switch (seller) {
      case ESeller.CARREFOUR:
        return ServerCarrefourService.getInstance();
      case ESeller.MERCADONA:
        return ServerMercadonaService.getInstance();
      default:
        throw new Error(`Unsupported seller: ${seller}`);
    }
  }

  static getTablePrefix(seller: ESeller): string {
    switch (seller) {
      case ESeller.CARREFOUR:
        return 'carrefour';
      case ESeller.MERCADONA:
        return 'mercadona';
      default:
        throw new Error(`Unsupported seller: ${seller}`);
    }
  }
}
