import { EAllergen, EVitamin, EMineral } from '~/types/IElement';
import { ILabelValue } from '~/types/IBaseEntities';

export const ALLERGENS = (t: (key: string) => string): ILabelValue<EAllergen>[] => {
  return [
    { value: EAllergen.CELERY, label: t('Elements.Allergens.celery') },
    { value: EAllergen.CORN, label: t('Elements.Allergens.corn') },
    {
      value: EAllergen.CRUSTACEAN_SHELLFISH,
      label: t('Elements.Allergens.crustaceanShellfish'),
    },
    { value: EAllergen.EGG, label: t('Elements.Allergens.egg') },
    { value: EAllergen.FISH, label: t('Elements.Allergens.fish') },
    { value: EAllergen.FRUITS, label: t('Elements.Allergens.fruits') },
    { value: EAllergen.GELATIN, label: t('Elements.Allergens.gelatin') },
    { value: EAllergen.GLUTEN, label: t('Elements.Allergens.gluten') },
    { value: EAllergen.LUPIN, label: t('Elements.Allergens.lupin') },
    { value: EAllergen.MEAT, label: t('Elements.Allergens.meat') },
    { value: EAllergen.MILK, label: t('Elements.Allergens.milk') },
    { value: EAllergen.MOLLUSKS, label: t('Elements.Allergens.mollusks') },
    { value: EAllergen.MUSTARD, label: t('Elements.Allergens.mustard') },
    { value: EAllergen.PEANUTS, label: t('Elements.Allergens.peanuts') },
    { value: EAllergen.SESAME, label: t('Elements.Allergens.sesame') },
    { value: EAllergen.SOYBEANS, label: t('Elements.Allergens.soybeans') },
    { value: EAllergen.SPICES, label: t('Elements.Allergens.spices') },
    { value: EAllergen.TREE_NUTS, label: t('Elements.Allergens.treeNuts') },
    { value: EAllergen.WHEAT, label: t('Elements.Allergens.wheat') },
  ];
};

export const VITAMINS = (t: (key: string) => string): ILabelValue<EVitamin>[] => {
  return [
    { value: EVitamin.VITAMIN_A, label: t('Elements.Vitamins.vitamin_a') },
    { value: EVitamin.VITAMIN_B1, label: t('Elements.Vitamins.vitamin_b1') },
    { value: EVitamin.VITAMIN_B12, label: t('Elements.Vitamins.vitamin_b12') },
    { value: EVitamin.VITAMIN_B2, label: t('Elements.Vitamins.vitamin_b2') },
    { value: EVitamin.VITAMIN_B3, label: t('Elements.Vitamins.vitamin_b3') },
    { value: EVitamin.VITAMIN_B5, label: t('Elements.Vitamins.vitamin_b5') },
    { value: EVitamin.VITAMIN_B6, label: t('Elements.Vitamins.vitamin_b6') },
    { value: EVitamin.VITAMIN_B7, label: t('Elements.Vitamins.vitamin_b7') },
    { value: EVitamin.VITAMIN_B9, label: t('Elements.Vitamins.vitamin_b9') },
    { value: EVitamin.VITAMIN_C, label: t('Elements.Vitamins.vitamin_c') },
    { value: EVitamin.VITAMIN_D, label: t('Elements.Vitamins.vitamin_d') },
    { value: EVitamin.VITAMIN_E, label: t('Elements.Vitamins.vitamin_e') },
    { value: EVitamin.VITAMIN_K, label: t('Elements.Vitamins.vitamin_k') },
    { value: EVitamin.CHOLINE, label: t('Elements.Vitamins.choline') },
  ];
};

export const MINERALS = (t: (key: string) => string): ILabelValue<EMineral>[] => {
  return [
    { value: EMineral.CALCIUM, label: t('Elements.Minerals.calcium') },
    { value: EMineral.CHLORIDE, label: t('Elements.Minerals.chloride') },
    { value: EMineral.CHROMIUM, label: t('Elements.Minerals.chromium') },
    { value: EMineral.COBALT, label: t('Elements.Minerals.cobalt') },
    { value: EMineral.COPPER, label: t('Elements.Minerals.copper') },
    { value: EMineral.FLUORIDE, label: t('Elements.Minerals.fluoride') },
    { value: EMineral.IODINE, label: t('Elements.Minerals.iodine') },
    { value: EMineral.IRON, label: t('Elements.Minerals.iron') },
    { value: EMineral.MAGNESIUM, label: t('Elements.Minerals.magnesium') },
    { value: EMineral.MANGANESE, label: t('Elements.Minerals.manganese') },
    { value: EMineral.MOLYBDENUM, label: t('Elements.Minerals.molybdenum') },
    { value: EMineral.PHOSPHORUS, label: t('Elements.Minerals.phosphorus') },
    { value: EMineral.POTASSIUM, label: t('Elements.Minerals.potassium') },
    { value: EMineral.SELENIUM, label: t('Elements.Minerals.selenium') },
    { value: EMineral.SODIUM, label: t('Elements.Minerals.sodium') },
    { value: EMineral.SULFUR, label: t('Elements.Minerals.sulfur') },
    { value: EMineral.ZINC, label: t('Elements.Minerals.zinc') },
  ];
};
