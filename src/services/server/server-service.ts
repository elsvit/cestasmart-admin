import { DISH_IMAGES_BUCKET } from '~/constants/config';
import { ServerMercadonaService } from './mercadona';
import { ServerCarrefourService } from './carrefour';
import { ServerGenericProductsService } from './genericProducts';
import { ServerDishesService } from './dishes';
import { apiDelete, apiGet, apiUpload, storageKeyFromPath } from '~/services/server/http';
import { waitForSellerCatalogLoad } from '~/store/products/initialLoadGate';

const IMAGE_KIND_BY_BUCKET: Record<string, string> = {
  products: 'products',
  'generic-product-images': 'products',
  dishes: 'dishes',
  'dish-images': 'dishes',
  avatars: 'avatars',
};

export function imageStorageKind(bucket: string): string {
  return IMAGE_KIND_BY_BUCKET[bucket] ?? bucket;
}

class ServerService {
  public mercadona: ServerMercadonaService;
  public carrefour: ServerCarrefourService;
  public genericProducts: ServerGenericProductsService;
  public dishes: ServerDishesService;

  constructor() {
    this.mercadona = ServerMercadonaService.getInstance();
    this.carrefour = ServerCarrefourService.getInstance();
    this.genericProducts = new ServerGenericProductsService();
    this.dishes = new ServerDishesService();
  }

  async uploadImage({
    file,
    bucket = DISH_IMAGES_BUCKET,
  }: {
    file: File;
    path?: string;
    bucket?: string;
    options?: {
      cacheControl?: string;
      upsert?: boolean;
    };
  }): Promise<{ path: string; url: string }> {
    return apiUpload(file, imageStorageKind(bucket));
  }

  async deleteImage({ path }: { path: string; bucket?: string }): Promise<void> {
    const key = storageKeyFromPath(path);
    if (!key) {
      return;
    }

    await apiDelete(`/api/uploads?path=${encodeURIComponent(key)}`);
  }

  async checkImageExists({ path }: { path: string; bucket?: string }): Promise<boolean> {
    return storageKeyFromPath(path) !== null;
  }

  async getImageAccessUrl(path: string): Promise<string> {
    const key = storageKeyFromPath(path);
    if (!key) {
      return path;
    }

    await waitForSellerCatalogLoad();

    const result = await apiGet<{ url: string; expiresIn: number | null }>(
      `/api/uploads/access-url?path=${encodeURIComponent(key)}`,
      0,
      15000,
    );
    return result.url;
  }

  async saveFileToMac(file: File, directory: string): Promise<string> {
    const timestamp = Date.now();
    const isThumbnail = file.size <= 10240;
    const prefix = isThumbnail ? 'dish_thumbnail' : 'dish_image';
    const fileName = `${prefix}_${timestamp}_${file.name}`;
    const downloadLink = document.createElement('a');
    downloadLink.href = URL.createObjectURL(file);
    downloadLink.download = fileName;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    setTimeout(() => {
      URL.revokeObjectURL(downloadLink.href);
    }, 1000);

    return `${directory}/${fileName}`;
  }
}

export const serverService = new ServerService();
export { ServerService };
