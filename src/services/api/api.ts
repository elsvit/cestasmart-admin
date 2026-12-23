import BaseApi from './BaseApi';
import ExampleApi from './ExampleApi';
import MercadonaApi from './MercadonaApi';
import CarrefourApi from './CarrefourApi';

export interface IApiServices {
  baseApi: BaseApi;
  exampleApi: ExampleApi;
  mercadonaApi: MercadonaApi;
  carrefourApi: CarrefourApi;
}

export function initApiServices(baseUrl?: string): IApiServices {
  const baseApi = new BaseApi(baseUrl);
  const exampleApi = new ExampleApi(baseApi);
  const mercadonaApi = new MercadonaApi(baseApi);
  const carrefourApi = new CarrefourApi(baseApi);

  return {
    baseApi,
    exampleApi,
    mercadonaApi,
    carrefourApi,
  };
}
