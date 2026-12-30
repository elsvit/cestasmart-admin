import { IGenericProduct } from '~/types/IGenericProduct';
import { ESizeFormat } from '~/types/ISizes';
import {
  GenericProductAiEnrichment,
  mineralsFromAi,
  otherElementsFromAi,
  vitaminsFromAi,
} from '~/services/server/ai';

export const applyGenericProductAiEnrichment = (
  product: IGenericProduct,
  enrichment: GenericProductAiEnrichment,
): IGenericProduct => ({
  ...product,
  nameEn: enrichment.nameEn || product.nameEn,
  description: enrichment.descriptionEs || product.description,
  descriptionEn: enrichment.descriptionEn || product.descriptionEn,
  weightPer100ml:
    product.sizeFormat === ESizeFormat.ML || product.sizeFormat === ESizeFormat.G
      ? enrichment.weightPer100Ml ?? product.weightPer100ml
      : product.weightPer100ml,
  weightPerUnit:
    product.sizeFormat === ESizeFormat.UD || product.sizeFormat === ESizeFormat.G
      ? enrichment.weightPerUnit ?? product.weightPerUnit
      : product.weightPerUnit,
  calories: enrichment.nutrition.calories,
  protein: enrichment.nutrition.protein,
  carbohydrates: enrichment.nutrition.carbohydrates,
  fat: enrichment.nutrition.fat,
  saturatedFat: enrichment.nutrition.saturatedFat,
  monounsaturatedFat: enrichment.nutrition.monounsaturatedFat,
  polyunsaturatedFat: enrichment.nutrition.polyunsaturatedFat,
  salt: enrichment.nutrition.salt,
  sugar: enrichment.nutrition.sugar,
  cholesterol: enrichment.nutrition.cholesterol,
  fiber: enrichment.nutrition.fiber,
  water: enrichment.nutrition.water,
  vitamins: vitaminsFromAi(enrichment.vitamins),
  minerals: mineralsFromAi(enrichment.minerals),
  otherElements: otherElementsFromAi(enrichment.otherElements),
  allergens: enrichment.allergens,
  nutriScore: enrichment.nutriScore,
  storageConditions: enrichment.storageConditions ?? product.storageConditions,
});
