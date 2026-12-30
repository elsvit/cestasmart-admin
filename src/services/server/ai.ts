import { EAllergen, EStorageCondition } from '~/types/IElement';
import { IMineralAmounts, IOtherElementAmounts, IVitaminAmounts } from '~/types/IGenericProduct';
import { apiPostNow } from './http';

export interface GenericProductAiMatch {
  seller?: string;
  name?: string;
}

export interface GenericProductAiEnrichRequest {
  name: string;
  categoryName?: string;
  description?: string;
  sizeFormat?: string;
  matchingProducts?: GenericProductAiMatch[];
}

export interface GenericProductAiEnrichment {
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  weightPer100Ml: number | null;
  weightPerUnit: number | null;
  nutrition: {
    calories: number | null;
    protein: number | null;
    carbohydrates: number | null;
    fat: number | null;
    saturatedFat: number | null;
    monounsaturatedFat: number | null;
    polyunsaturatedFat: number | null;
    salt: number | null;
    sugar: number | null;
    cholesterol: number | null;
    fiber: number | null;
    water: number | null;
  };
  vitamins: { id: string; amount: number }[];
  minerals: { id: string; amount: number }[];
  otherElements: { id: string; amount: number }[];
  allergens: EAllergen[] | null;
  nutriScore: 'A' | 'B' | 'C' | 'D' | 'E' | null;
  storageConditions: EStorageCondition | null;
}

const toAmountMap = (
  items: { id: string; amount: number }[] | undefined,
): Record<string, number> | null => {
  if (!items?.length) {
    return null;
  }

  const amounts: Record<string, number> = {};
  for (const item of items) {
    if (item?.id && Number.isFinite(item.amount)) {
      amounts[item.id] = item.amount;
    }
  }

  return Object.keys(amounts).length > 0 ? amounts : null;
};

export const vitaminsFromAi = (
  items: { id: string; amount: number }[] | undefined,
): IVitaminAmounts => toAmountMap(items);

export const mineralsFromAi = (
  items: { id: string; amount: number }[] | undefined,
): IMineralAmounts => toAmountMap(items);

export const otherElementsFromAi = (
  items: { id: string; amount: number }[] | undefined,
): IOtherElementAmounts => toAmountMap(items);

export function enrichGenericProductWithAi(
  payload: GenericProductAiEnrichRequest,
): Promise<GenericProductAiEnrichment> {
  return apiPostNow<GenericProductAiEnrichment>('/api/ai/generic-product/enrich', payload, 120000);
}

export function generateGenericProductImageWithAi(payload: {
  name: string;
  description?: string;
}): Promise<{ b64: string; mimeType: string }> {
  return apiPostNow<{ b64: string; mimeType: string }>(
    '/api/ai/generic-product/image',
    payload,
    180000,
  );
}

export function fileFromAiImage(b64: string, mimeType: string, fileName: string): File {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new File([bytes], fileName, { type: mimeType || 'image/png' });
}
