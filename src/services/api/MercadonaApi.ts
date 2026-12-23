import BaseApi from './BaseApi';
import { Lang } from '~/types';

export default class MercadonaApi {
  constructor(baseApi: BaseApi) {
    this.baseApi = baseApi;
  }

  public baseApi: BaseApi;

  public getCategories = (lang: Lang): Promise<any> =>
    this.baseApi.get(`/categories/`, { lang, wh: 'alc1' });

  public getProducts = (lang: Lang, categoryId: number): Promise<any> =>
    this.baseApi.get(`/categories/${categoryId}/`, {
      lang,
      wh: 'alc1',
    });

  public getProduct = (lang: Lang, productId: number | string): Promise<any> =>
    this.baseApi.get(`/products/${productId}/`, {
      lang,
      wh: 'alc1',
    });
}
