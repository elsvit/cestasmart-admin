import { ESellerSizeFormat, ESizeFormat } from '~/types/ISizes';

/**
 * Converts size units to standardized format
 * KG/kg/Kg -> g, L/l -> ml
 */
export const standardizeSizeUnits = (
  size: number,
  sizeFormat: ESellerSizeFormat
): { size: number; sizeFormat: ESizeFormat } => {
  switch (sizeFormat) {
    case ESellerSizeFormat.KG:
      return { size: size * 1000, sizeFormat: ESizeFormat.G };
    case ESellerSizeFormat.L:
      return { size: size * 1000, sizeFormat: ESizeFormat.ML };
    case ESellerSizeFormat.DOCENA:
      return { size: 12, sizeFormat: ESizeFormat.UD };
    case ESellerSizeFormat.UD:
      return { size: 1, sizeFormat: ESizeFormat.UD };
    case ESellerSizeFormat.G:
      return { size: size, sizeFormat: ESizeFormat.G };
    case ESellerSizeFormat.ML:
      return { size: size, sizeFormat: ESizeFormat.ML };
    case ESellerSizeFormat.M:
      return { size: size, sizeFormat: ESizeFormat.M };
    case ESellerSizeFormat.SM:
      return { size: size, sizeFormat: ESizeFormat.SM };
    case ESellerSizeFormat.MM:
      return { size: size, sizeFormat: ESizeFormat.MM };
    default:
      return { size, sizeFormat: ESizeFormat.G };
  }
};

/**
 * Converts a size string with unit to standardized format
 * Examples: "1kg" -> { size: 1000, sizeFormat: ESizeFormat.G }
 *           "500ml" -> { size: 500, sizeFormat: ESizeFormat.ML }
 *           "2L" -> { size: 2000, sizeFormat: ESizeFormat.ML }
 */
export const parseAndStandardizeSize = (
  sizeString: string
): { size: number; sizeFormat: ESizeFormat } | null => {
  if (!sizeString) return null;

  // Match patterns like "1kg", "500g", "2L", "750ml", etc.
  const sizeMatch = sizeString.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|l|ml|cl)/i);
  if (!sizeMatch) return null;

  const value = parseFloat(sizeMatch[1].replace(',', '.'));
  const unit = sizeMatch[2].toLowerCase();

  switch (unit) {
    case 'kg':
      return { size: value * 1000, sizeFormat: ESizeFormat.G };
    case 'g':
      return { size: value, sizeFormat: ESizeFormat.G };
    case 'l':
      return { size: value * 1000, sizeFormat: ESizeFormat.ML };
    case 'ml':
      return { size: value, sizeFormat: ESizeFormat.ML };
    case 'cl':
      return { size: value * 10, sizeFormat: ESizeFormat.ML };
    default:
      return null;
  }
};

/**
 * Formats a size for display, always showing in standard units (g, ml)
 */
export const formatSizeForDisplay = (size: number, sizeFormat: ESizeFormat): string => {
  switch (sizeFormat) {
    case ESizeFormat.G:
      return `${size}g`;
    case ESizeFormat.ML:
      return `${size}ml`;
    case ESizeFormat.UD:
      return `${size} ud`;
    // case ESizeFormat.DOCENA:
    //   return `${size} docena`;
    default:
      return `${size} ${sizeFormat}`; // TODO: check if this is correct
  }
};

export const getStandardSizeFormatName = (sizeFormat: ESizeFormat = ESizeFormat.G): string => {
  let unit = '';
  switch (sizeFormat.toLowerCase()) {
    // case ESizeFormat.L:
    case ESizeFormat.ML:
      unit = '100ml';
      break;
    case ESizeFormat.UD:
      unit = '1ud';
      break;
    // case ESizeFormat.KG:
    case ESizeFormat.G:
    default:
      unit = '100g';
  }
  return unit;
};
