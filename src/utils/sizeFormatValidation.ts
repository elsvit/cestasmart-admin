import { ESizeFormat } from '~/types/ISizes';
import { IProduct } from '~/types/IProduct';

export const ALLOWED_SIZE_FORMATS = [ESizeFormat.ML, ESizeFormat.G, ESizeFormat.UD];

const normalizeSizeFormat = (sizeFormat?: string | null): string =>
  String(sizeFormat || '')
    .trim()
    .toLowerCase();

/**
 * Validates if a product has an allowed size format
 */
export const isValidSizeFormat = (sizeFormat?: string): boolean => {
  if (!sizeFormat) return false;
  return ALLOWED_SIZE_FORMATS.includes(sizeFormat as ESizeFormat);
};

export const hasMixedGramAndMlFormats = (
  generalFormat: string,
  matchingFormats: Array<string | null | undefined>
): boolean => {
  const general = normalizeSizeFormat(generalFormat);
  if (general !== ESizeFormat.G && general !== ESizeFormat.ML) {
    return false;
  }

  return matchingFormats.some(format => {
    const matching = normalizeSizeFormat(format);
    return (
      (matching === ESizeFormat.G || matching === ESizeFormat.ML) && matching !== general
    );
  });
};

export const hasMixedGramAndUdFormats = (
  generalFormat: string,
  matchingFormats: Array<string | null | undefined>
): boolean => {
  const general = normalizeSizeFormat(generalFormat);
  if (general !== ESizeFormat.G && general !== ESizeFormat.UD) {
    return false;
  }

  return matchingFormats.some(format => {
    const matching = normalizeSizeFormat(format);
    return (
      (matching === ESizeFormat.G || matching === ESizeFormat.UD) && matching !== general
    );
  });
};

export const shouldShowWeightPer100Ml = (
  generalFormat: string,
  matchingFormats: Array<string | null | undefined>
): boolean =>
  normalizeSizeFormat(generalFormat) === ESizeFormat.ML ||
  hasMixedGramAndMlFormats(generalFormat, matchingFormats);

export const shouldShowWeightPerUnit = (
  generalFormat: string,
  matchingFormats: Array<string | null | undefined>
): boolean =>
  normalizeSizeFormat(generalFormat) === ESizeFormat.UD ||
  hasMixedGramAndUdFormats(generalFormat, matchingFormats);

export const isCompatibleMatchingSizeFormat = (
  generalFormat: string,
  matchingFormat?: string | null
): boolean => {
  const general = normalizeSizeFormat(generalFormat);
  const matching = normalizeSizeFormat(matchingFormat);
  if (!isValidSizeFormat(general) || !isValidSizeFormat(matching)) {
    return false;
  }
  if (general === matching) {
    return true;
  }

  const formats = new Set([general, matching]);
  return (
    (formats.has(ESizeFormat.G) && formats.has(ESizeFormat.ML)) ||
    (formats.has(ESizeFormat.G) && formats.has(ESizeFormat.UD))
  );
};

/**
 * Validates if matching products can be converted to the generic product size format
 */
export const validateSizeFormatConsistency = (
  generalFormat: ESizeFormat,
  products: IProduct[]
): boolean => {
  if (!isValidSizeFormat(generalFormat)) {
    return false;
  }

  return products.every(product =>
    isCompatibleMatchingSizeFormat(generalFormat, product.sizeFormat)
  );
};

/**
 * Gets the display name for a size format
 */
export const getStandardSizeFormatName = (format: ESizeFormat): string => {
  switch (format) {
    case ESizeFormat.ML:
      return 'Milliliters (ml)';
    case ESizeFormat.G:
      return 'Grams (g)';
    case ESizeFormat.UD:
      return 'Units (ud)';
    // case ESizeFormat.DOCENA:
    //   return 'Docenas (docena)';
    default:
      return format; // TODO check if this is correct
  }
};
