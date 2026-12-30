import { IGenericProduct } from '~/types/IGenericProduct';
import { ESizeFormat } from '~/types/ISizes';
import { compactNutrientAmounts } from '~/utils/nutrientAmounts';
import { EOtherElement } from '~/types/IElement';
import { toStoredImagePath } from '~/utils/imageUtils';
import { ProductFormData } from './types';

export const toGenericProductPayload = (
  formData: ProductFormData
): Omit<IGenericProduct, 'id'> => ({
  name: formData.name.trim(),
  description: formData.description.trim() || undefined,
  nameEn: formData.nameEn?.trim() || undefined,
  descriptionEn: formData.descriptionEn?.trim() || undefined,
  sizeFormat: formData.sizeFormat,
  weightPerUnit:
    formData.sizeFormat === ESizeFormat.UD || formData.sizeFormat === ESizeFormat.G
      ? formData.weightPerUnit
      : null,
  weightPer100ml:
    formData.sizeFormat === ESizeFormat.ML || formData.sizeFormat === ESizeFormat.G
      ? formData.weightPer100ml
      : null,
  matchingProducts: formData.matchingProducts,
  image: toStoredImagePath(formData.image),
  thumbnail: toStoredImagePath(formData.thumbnail || formData.image),
  calories: formData.calories,
  protein: formData.protein,
  fat: formData.fat,
  carbohydrates: formData.carbohydrates,
  salt: formData.salt,
  sugar: formData.sugar,
  fiber: formData.fiber,
  saturatedFat: formData.saturatedFat,
  monounsaturatedFat: formData.monounsaturatedFat,
  polyunsaturatedFat: formData.polyunsaturatedFat,
  cholesterol: formData.cholesterol,
  water: formData.water,
  vitamins: compactNutrientAmounts(formData.vitamins),
  minerals: compactNutrientAmounts(formData.minerals),
  otherElements: compactNutrientAmounts(formData.otherElements),
  nutriScore: formData.nutriScore,
  totalDissolvedSolids:
    compactNutrientAmounts(formData.otherElements)?.[EOtherElement.TOTAL_DISSOLVED_SOLIDS] ??
    null,
  allergens: formData.allergens ?? [],
  storageConditions: formData.storageConditions,
  rate: formData.rate,
});
