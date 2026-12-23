import { ESizeFormat, EPackaging } from '~/types/ISizes';
import { ILabelValue } from '~/types/IBaseEntities';

// Create label-value arrays for selectors
export const SIZE_FORMATS = (t: (key: string) => string): ILabelValue<ESizeFormat>[] => {
  return [
    { value: ESizeFormat.G, label: t('Sizes.g') },
    { value: ESizeFormat.ML, label: t('Sizes.ml') },
    // { value: ESizeFormat.KG, label: t('Sizes.kg') },
    // { value: ESizeFormat.L, label: t('Sizes.l') },
    { value: ESizeFormat.UD, label: t('Sizes.ud') },
    // { value: ESizeFormat.M, label: t('Sizes.m') },
    // { value: ESizeFormat.DOCENA, label: t('Sizes.docena') },
    // { value: ESizeFormat.SM, label: t('Sizes.sm') },
    // { value: ESizeFormat.MM, label: t('Sizes.mm') },
  ];
};

export const PACKAGING_OPTIONS = (t: (key: string) => string): ILabelValue<EPackaging>[] => {
  // Create the options array
  const options = [
    { value: EPackaging.BANDEJA, label: t('Packaging.bandeja') },
    { value: EPackaging.BENJAMIN, label: t('Packaging.benjamin') },
    { value: EPackaging.BOL, label: t('Packaging.bol') },
    { value: EPackaging.BOLSA, label: t('Packaging.bolsa') },
    { value: EPackaging.BOTE, label: t('Packaging.bote') },
    { value: EPackaging.BOTELLA, label: t('Packaging.botella') },
    { value: EPackaging.BOTELLIN, label: t('Packaging.botellin') },
    { value: EPackaging.BRICK, label: t('Packaging.brick') },
    { value: EPackaging.CAJA, label: t('Packaging.caja') },
    { value: EPackaging.FRASCO, label: t('Packaging.frasco') },
    { value: EPackaging.GARRAFA, label: t('Packaging.garrafa') },
    { value: EPackaging.GRANEL, label: t('Packaging.granel') },
    { value: EPackaging.LATA, label: t('Packaging.lata') },
    { value: EPackaging.MALLA, label: t('Packaging.malla') },
    { value: EPackaging.MANOJO, label: t('Packaging.manojo') },
    { value: EPackaging.PIEZA_MEDIO, label: t('Packaging.mediaPieza') },
    { value: EPackaging.PIEZA_CUARTO, label: t('Packaging.unCuartoPieza') },
    { value: EPackaging.PAQUETE, label: t('Packaging.paquete') },
    { value: EPackaging.PASTILLA, label: t('Packaging.pastilla') },
    { value: EPackaging.PACK_2, label: t('Packaging.pack2') },
    { value: EPackaging.PACK_3, label: t('Packaging.pack3') },
    { value: EPackaging.PACK_4, label: t('Packaging.pack4') },
    { value: EPackaging.PACK_5, label: t('Packaging.pack5') },
    { value: EPackaging.PACK_6, label: t('Packaging.pack6') },
    { value: EPackaging.PACK_8, label: t('Packaging.pack8') },
    { value: EPackaging.PACK_9, label: t('Packaging.pack9') },
    { value: EPackaging.PACK_10, label: t('Packaging.pack10') },
    { value: EPackaging.PACK_12, label: t('Packaging.pack12') },
    { value: EPackaging.PACK_16, label: t('Packaging.pack16') },
    { value: EPackaging.PIEZA, label: t('Packaging.pieza') },
    { value: EPackaging.SACO, label: t('Packaging.saco') },
    { value: EPackaging.SOBRE, label: t('Packaging.sobre') },
    { value: EPackaging.SPRAY, label: t('Packaging.spray') },
    { value: EPackaging.TABLETA, label: t('Packaging.tableta') },
    { value: EPackaging.TARRINA, label: t('Packaging.tarrina') },
    { value: EPackaging.TARRITO, label: t('Packaging.tarrito') },
    { value: EPackaging.TUBO, label: t('Packaging.tubo') },
    { value: EPackaging.VASO, label: t('Packaging.vaso') },
  ];

  // Sort options alphabetically by their translated labels
  return options.sort((a, b) => a.label.localeCompare(b.label));
};
