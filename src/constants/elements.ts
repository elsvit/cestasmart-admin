import {
  EAllergen,
  EMeasureUnit,
  EMineral,
  EOtherElement,
  EStorageCondition,
  EVitamin,
} from '~/types/IElement';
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

export const OTHER_ELEMENTS = (t: (key: string) => string): ILabelValue<EOtherElement>[] => {
  return [
    { value: EOtherElement.ALCOHOL, label: t('Elements.OtherElements.alcohol') },
    { value: EOtherElement.ACETIC_ACID, label: t('Elements.OtherElements.acetic_acid') },
    { value: EOtherElement.CITRIC_ACID, label: t('Elements.OtherElements.citric_acid') },
    { value: EOtherElement.LACTIC_ACID, label: t('Elements.OtherElements.lactic_acid') },
    { value: EOtherElement.MALIC_ACID, label: t('Elements.OtherElements.malic_acid') },
    { value: EOtherElement.TARTARIC_ACID, label: t('Elements.OtherElements.tartaric_acid') },
    { value: EOtherElement.CAFFEINE, label: t('Elements.OtherElements.caffeine') },
    { value: EOtherElement.TAURINE, label: t('Elements.OtherElements.taurine') },
    { value: EOtherElement.CREATINE, label: t('Elements.OtherElements.creatine') },
    { value: EOtherElement.CARNITINE, label: t('Elements.OtherElements.carnitine') },
    { value: EOtherElement.COENZYME_Q10, label: t('Elements.OtherElements.coenzyme_q10') },
    { value: EOtherElement.POLYPHENOLS, label: t('Elements.OtherElements.polyphenols') },
    { value: EOtherElement.FLAVONOIDS, label: t('Elements.OtherElements.flavonoids') },
    { value: EOtherElement.ANTHOCYANINS, label: t('Elements.OtherElements.anthocyanins') },
    { value: EOtherElement.PHYTOSTEROLS, label: t('Elements.OtherElements.phytosterols') },
    { value: EOtherElement.STARCH, label: t('Elements.OtherElements.starch') },
    { value: EOtherElement.POLYOLS, label: t('Elements.OtherElements.polyols') },
    { value: EOtherElement.RESISTANT_STARCH, label: t('Elements.OtherElements.resistant_starch') },
    { value: EOtherElement.OLIGOSACCHARIDES, label: t('Elements.OtherElements.oligosaccharides') },
    { value: EOtherElement.TRANS_FAT, label: t('Elements.OtherElements.trans_fat') },
    { value: EOtherElement.OMEGA_3, label: t('Elements.OtherElements.omega_3') },
    { value: EOtherElement.OMEGA_6, label: t('Elements.OtherElements.omega_6') },
    { value: EOtherElement.EPA, label: t('Elements.OtherElements.epa') },
    { value: EOtherElement.DHA, label: t('Elements.OtherElements.dha') },
    { value: EOtherElement.ASH, label: t('Elements.OtherElements.ash') },
    { value: EOtherElement.ORGANIC_ACIDS, label: t('Elements.OtherElements.organic_acids') },
    { value: EOtherElement.PURINES, label: t('Elements.OtherElements.purines') },
    { value: EOtherElement.NITRATES, label: t('Elements.OtherElements.nitrates') },
    { value: EOtherElement.OXALATES, label: t('Elements.OtherElements.oxalates') },
    { value: EOtherElement.PHYTOESTROGENS, label: t('Elements.OtherElements.phytoestrogens') },
    {
      value: EOtherElement.WATER_SOLUBLE_EXTRACT,
      label: t('Elements.OtherElements.water_soluble_extract'),
    },
    {
      value: EOtherElement.TOTAL_DISSOLVED_SOLIDS,
      label: t('Elements.OtherElements.total_dissolved_solids'),
    },
  ];
};

export const OTHER_ELEMENT_UNITS: Record<EOtherElement, EMeasureUnit> = {
  [EOtherElement.ALCOHOL]: EMeasureUnit.PERCENT,
  [EOtherElement.ACETIC_ACID]: EMeasureUnit.G,
  [EOtherElement.CITRIC_ACID]: EMeasureUnit.G,
  [EOtherElement.LACTIC_ACID]: EMeasureUnit.G,
  [EOtherElement.MALIC_ACID]: EMeasureUnit.G,
  [EOtherElement.TARTARIC_ACID]: EMeasureUnit.G,
  [EOtherElement.CAFFEINE]: EMeasureUnit.MG,
  [EOtherElement.TAURINE]: EMeasureUnit.MG,
  [EOtherElement.CREATINE]: EMeasureUnit.MG,
  [EOtherElement.CARNITINE]: EMeasureUnit.MG,
  [EOtherElement.COENZYME_Q10]: EMeasureUnit.MG,
  [EOtherElement.POLYPHENOLS]: EMeasureUnit.MG,
  [EOtherElement.FLAVONOIDS]: EMeasureUnit.MG,
  [EOtherElement.ANTHOCYANINS]: EMeasureUnit.MG,
  [EOtherElement.PHYTOSTEROLS]: EMeasureUnit.MG,
  [EOtherElement.STARCH]: EMeasureUnit.G,
  [EOtherElement.POLYOLS]: EMeasureUnit.G,
  [EOtherElement.RESISTANT_STARCH]: EMeasureUnit.G,
  [EOtherElement.OLIGOSACCHARIDES]: EMeasureUnit.G,
  [EOtherElement.TRANS_FAT]: EMeasureUnit.G,
  [EOtherElement.OMEGA_3]: EMeasureUnit.G,
  [EOtherElement.OMEGA_6]: EMeasureUnit.G,
  [EOtherElement.EPA]: EMeasureUnit.MG,
  [EOtherElement.DHA]: EMeasureUnit.MG,
  [EOtherElement.ASH]: EMeasureUnit.G,
  [EOtherElement.ORGANIC_ACIDS]: EMeasureUnit.G,
  [EOtherElement.PURINES]: EMeasureUnit.MG,
  [EOtherElement.NITRATES]: EMeasureUnit.MG,
  [EOtherElement.OXALATES]: EMeasureUnit.MG,
  [EOtherElement.PHYTOESTROGENS]: EMeasureUnit.MG,
  [EOtherElement.WATER_SOLUBLE_EXTRACT]: EMeasureUnit.PERCENT,
  [EOtherElement.TOTAL_DISSOLVED_SOLIDS]: EMeasureUnit.MG,
};

export const MEASURE_UNITS = (t: (key: string) => string): Record<EMeasureUnit, string> => ({
  [EMeasureUnit.PERCENT]: t('Measures.percent'),
  [EMeasureUnit.G]: t('Measures.g'),
  [EMeasureUnit.MG]: t('Measures.mg'),
  [EMeasureUnit.ML]: t('Measures.ml'),
});

export const STORAGE_CONDITIONS = (
  t: (key: string) => string,
): ILabelValue<EStorageCondition>[] => [
  {
    value: EStorageCondition.ROOM_TEMPERATURE,
    label: t('Elements.StorageConditions.room_temperature'),
  },
  {
    value: EStorageCondition.COOL_DRY_PLACE,
    label: t('Elements.StorageConditions.cool_dry_place'),
  },
  {
    value: EStorageCondition.COOL_DRY_PLACE_AWAY_FROM_LIGHT,
    label: t('Elements.StorageConditions.cool_dry_place_away_from_light'),
  },
  {
    value: EStorageCondition.COOL_DARK_PLACE,
    label: t('Elements.StorageConditions.cool_dark_place'),
  },
  {
    value: EStorageCondition.REFRIGERATED,
    label: t('Elements.StorageConditions.refrigerated'),
  },
  {
    value: EStorageCondition.FROZEN,
    label: t('Elements.StorageConditions.frozen'),
  },
  {
    value: EStorageCondition.COOL_DRY_PLACE_REFRIGERATE_AFTER_OPENING,
    label: t('Elements.StorageConditions.cool_dry_place_refrigerate_after_opening'),
  },
  {
    value: EStorageCondition.ROOM_TEMPERATURE_REFRIGERATE_AFTER_OPENING,
    label: t('Elements.StorageConditions.room_temperature_refrigerate_after_opening'),
  },
];
