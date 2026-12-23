import queryString from 'query-string';

import { API_PATH } from '~/constants/config';

export enum ApiMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
}

type ResponseTypes = unknown; // TODO: change

interface IFetchResult {
  url: string;
  method: ApiMethod;
  // eslint-disable-next-line
  value?: any;
  // eslint-disable-next-line
  headers?: any;
}

interface IFetchOptions {
  method: ApiMethod;
  credentials?: string;
  headers?: IStringDict;
  body?: string | FormData;
}

export default class BaseApi {
  public baseApiURL: string;

  constructor(baseURL = '') {
    this.baseApiURL = `${baseURL}${API_PATH}`;
  }

  // eslint-disable-next-line
  private request = (url: string, options: any): Promise<ResponseTypes> =>
    new Promise((resolve, reject) => {
      fetch(url, options)
        .then(res => {
          if (!res.ok) {
            throw new Error(`BaseApi HTTP error! status: ${res.status}`);
          }

          return res.json();
        })
        .then(res => {
          if (res) {
            resolve(res);
          } else {
            reject(res);
          }
        })
        .catch(err => {
          reject({
            success: false,
            error: err,
          });
        });
    });

  public handleFetch = ({ url, method, value = null }: IFetchResult): Promise<ResponseTypes> => {
    let queryPath = `${this.baseApiURL}${url}`;

    const options: IFetchOptions = {
      method,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain, */*',
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Referer: 'https://tienda.mercadona.es/',
        Origin: 'https://tienda.mercadona.es',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-origin',
      },
    };

    if (value !== null) {
      if (method === ApiMethod.GET) {
        queryPath += `?${queryString.stringify(value)}`;
      } else {
        options.body = JSON.stringify(value);
      }
    }

    return this.request(queryPath, options);
  };

  public get = (url: string, value?: Record<string, string>): Promise<ResponseTypes> =>
    this.handleFetch({
      url,
      method: ApiMethod.GET,
      value,
    });
}
