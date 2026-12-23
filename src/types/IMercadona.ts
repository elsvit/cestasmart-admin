import { Lang } from '~/types/ISettings';

// Mercadona
export interface IMercadonaCategoriesRequest {
  lang: Lang; // 'es', 'en'
}

export enum IMercadonaPackaging {
  BOTE = 'Bote',
  GARRAFA = 'Garrafa',
  PAQUETE = 'Paquete',
}

export interface IMercadonaCategoriesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: {
    id: string | number;
    is_extended: boolean;
    name: string;
    order: number;
    categories: {
      id: string | number;
      is_extended: boolean;
      name: string;
      order: number;
    }[];
  }[];
}

export interface IMercadonaCategoryRequest {
  lang: Lang; // 'es', 'en'
  categoryId: number; // 112
}

export interface IMercadonaCategoryResponse {
  id: string | number;
  is_extended: boolean;
  name: string;
  order: number;
  categories: {
    id: string | number;
    is_extended: boolean;
    image?: string;
    name: string;
    order: number;
    products: IMercadonaProductResponse[];
    //   products: {
    //     id: string; // "4241"
    //     display_name: string; // "Aceite de oliva 0,4º Hacendado"
    //     packaging: IMercadonaPackaging; // "Botella" or "Garrafa"
    //     thumbnail?: string;
    //     share_url?: string;
    //     price_instructions: {
    //       total_units?: number; // 4
    //       unit_name?: string; // 'sobres'
    //       size_format: string; // 'l'
    //       reference_format: string; // 'L'
    //       unit_price: string; // "1.29"
    //       reference_price: string; // "1.29"
    //       unit_size: number; // 1
    //     };
    //   }[];
  }[];
}

export interface IMercadonaProductRequest {
  lang: Lang; // 'es', 'en'
  productId: number | string; // 4241
}

export interface IMercadonaProductResponse {
  badges: {
    is_water: boolean;
    requires_age_check: boolean;
  };
  brand: string;
  categories: {
    id: number;
    level: number;
    order: number;
    name: string;
  }[];
  details: {
    brand: string;
    origin: string;
  };
  display_name: string;
  ean: string;
  extra_info: string[];
  id: string;
  is_bulk: boolean;
  is_variable_weight: boolean;
  limit: number;
  nutrition_information: {
    allergens: string;
    ingredients: string;
  };
  origin: string;
  packaging: string;
  photos: {
    perspective: number;
    regular: string;
    thumbnail: string;
    zoom: string;
  }[];
  price_instructions: {
    approx_size: boolean;
    bulk_price: string;
    bunch_selector: boolean;
    drained_weight: number | null;
    increment_bunch_amount: number;
    is_new: boolean;
    is_pack: boolean;
    pack_size: number | null;
    previous_unit_price: string;
    price_decreased: boolean;
    reference_format: string;
    reference_price: string;
    selling_method: number;
    size_format: string;
    total_units: number | null;
    unit_name: string | null;
    unit_price: string;
    unit_selector: boolean;
    unit_size: number;
  };
  published: boolean;
  share_url: string;
  slug: string;
  status: string | null;
  thumbnail: string;
  unavailable_from: string | null;
  unavailable_weekdays: string[];
}
