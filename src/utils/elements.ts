import { EAllergen, EMineral, EOtherElement, EVitamin } from '~/types/IElement';
import { ILabelValue } from '~/types/IBaseEntities';

// Helper function to create label-value pairs with translations
const createLabelValueArray = <T extends string>(
  enumValues: Record<string, T>,
  translationKey: string,
  t: (key: string) => string
): ILabelValue<T>[] => {
  return Object.values(enumValues).map(value => ({
    value,
    label: t(`Elements.${translationKey}.${value}`),
  }));
};

// Export the function for use in components
export const createAllergensList = (t: (key: string) => string): ILabelValue<EAllergen>[] => {
  return createLabelValueArray(EAllergen, 'Allergens', t);
};

export const createVitaminsList = (t: (key: string) => string): ILabelValue<EVitamin>[] => {
  return createLabelValueArray(EVitamin, 'Vitamins', t);
};

export const createMineralsList = (t: (key: string) => string): ILabelValue<EMineral>[] => {
  return createLabelValueArray(EMineral, 'Minerals', t);
};

export const createOtherElementsList = (t: (key: string) => string): ILabelValue<EOtherElement>[] => {
  return createLabelValueArray(EOtherElement, 'OtherElements', t);
};

// Helper function to get all allergens as an array
export const getAllAllergens = (): EAllergen[] => {
  return Object.values(EAllergen);
};

// Helper function to get all vitamins as an array
export const getAllVitamins = (): EVitamin[] => {
  return Object.values(EVitamin);
};

// Helper function to get all minerals as an array
export const getAllMinerals = (): EMineral[] => {
  return Object.values(EMineral);
};

export const getAllOtherElements = (): EOtherElement[] => {
  return Object.values(EOtherElement);
};

// Update the function signature to accept null and complete the implementation
export function getNutritionalValue(
  label: string,
  value: number,
  sizeFormat: string | null | undefined
): string {
  if (sizeFormat == null) {
    return `${label}: ${value}`;
  }

  // Add the rest of your existing logic here
  // For example:
  switch (sizeFormat) {
    case 'g':
      return `${label}: ${value}g`;
    case 'ml':
      return `${label}: ${value}ml`;
    case 'piece':
      return `${label}: ${value} piece(s)`;
    case 'serving':
      return `${label}: ${value} serving(s)`;
    default:
      return `${label}: ${value} ${sizeFormat}`;
  }
}

// Helper function to get allergen display name
export const getAllergenDisplayName = (allergen: EAllergen): string => {
  const displayNames: Record<EAllergen, string> = {
    [EAllergen.CELERY]: 'Celery',
    [EAllergen.CORN]: 'Corn (Maize)',
    [EAllergen.CRUSTACEAN_SHELLFISH]: 'Crustacean Shellfish',
    [EAllergen.EGG]: 'Egg',
    [EAllergen.FISH]: 'Fish',
    [EAllergen.FRUITS]: 'Fruits (Oral Allergy Syndrome)',
    [EAllergen.GELATIN]: 'Gelatin',
    [EAllergen.GLUTEN]: 'Gluten',
    [EAllergen.LUPIN]: 'Lupin (Lupine)',
    [EAllergen.MEAT]: 'Meat (Alpha-gal syndrome)',
    [EAllergen.MILK]: 'Milk',
    [EAllergen.MOLLUSKS]: 'Mollusks',
    [EAllergen.MUSTARD]: 'Mustard',
    [EAllergen.PEANUTS]: 'Peanuts',
    [EAllergen.SESAME]: 'Sesame',
    [EAllergen.SOYBEANS]: 'Soybeans (Soy)',
    [EAllergen.SPICES]: 'Spices',
    [EAllergen.TREE_NUTS]: 'Tree Nuts',
    [EAllergen.WHEAT]: 'Wheat',
  };

  return displayNames[allergen] || allergen;
};
