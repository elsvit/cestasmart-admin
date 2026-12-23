import { ESizeFormat } from '~/types/ISizes';
import { IProduct } from '~/types/IProduct';

export const ALLOWED_SIZE_FORMATS = [ESizeFormat.ML, ESizeFormat.G, ESizeFormat.UD];

/**
 * Validates if a product has an allowed size format
 */
export const isValidSizeFormat = (sizeFormat?: string): boolean => {
  if (!sizeFormat) return false;
  return ALLOWED_SIZE_FORMATS.includes(sizeFormat as ESizeFormat);
};

/**
 * Validates if all products have the same size format
 */
export const validateSizeFormatConsistency = (
  generalFormat: ESizeFormat,
  products: IProduct[]
): boolean => {
  // Check if general format is allowed
  if (!isValidSizeFormat(generalFormat)) {
    return false;
  }

  // Check if all products have the same format
  return products.every(product => {
    if (!product.sizeFormat) {
      return false;
    }
    return product.sizeFormat === generalFormat;
  });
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
