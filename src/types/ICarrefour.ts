export enum ICarrefourProductMeasure {
  // TODO check if needed
  UD = 'ud',
  KG = 'kg',
  L = 'l',
  DOCENA = 'docena', // 12 uds
}

export interface ICarrefourTargetCategory {
  id: string;
  name: string;
  url: string;
}

export interface ICarrefourSubcategory {
  name: string;
  id: string;
  products: string[];
}

export interface ICarrefourCategory {
  name: string;
  id: string;
  subcategories: ICarrefourSubcategory[];
}

export interface ICarrefourMainCategory {
  name: string;
  id: string;
  categories: ICarrefourCategory[];
}

export interface ICarrefourProductsJSON {
  date: string;
  totalMainCategories: number;
  processedMainCategories: number;
  targetCategories: ICarrefourTargetCategory[];
  categories: ICarrefourMainCategory[];
  products: {
    [key: string]: ICarrefourProduct;
  };
}

export interface ICarrefourProductsNutritionsJSON {
  id: string;
  url?: string;
  calories?: number;
  fat?: number;
  protein?: number;
  carbohydrates?: number;
  salt?: number;
  timestamp?: string;
  name?: string;
  price?: string;
  imageUrl?: string;
}

export interface ICarrefourProductPriceJSON {
  price: string;
  pricePerUnit: string;
  date: string;
}

export interface ICarrefourProductsPricesJSON {
  date: string;
  totalProducts: number;
  prices: {
    [key: string]: ICarrefourProductPriceJSON;
  };
}

export interface ICarrefourProduct {
  id: string;
  name: string;
  price?: string;
  pricePerUnit?: string;
  imageUrl: string;
  nameLink: string;
  date: string;
}
