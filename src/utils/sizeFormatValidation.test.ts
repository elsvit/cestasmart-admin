import { ESizeFormat, ESellerSizeFormat } from '~/types/ISizes';
import { IProduct } from '~/types/IProduct';
import {
  isValidSizeFormat,
  validateSizeFormatConsistency,
  getStandardSizeFormatName,
} from './sizeFormatValidation';

describe('sizeFormatValidation', () => {
  describe('isValidSizeFormat', () => {
    it('should return true for valid size formats', () => {
      expect(isValidSizeFormat(ESellerSizeFormat.ML)).toBe(true);
      expect(isValidSizeFormat(ESellerSizeFormat.G)).toBe(true);
      expect(isValidSizeFormat(ESellerSizeFormat.UD)).toBe(true);
      expect(isValidSizeFormat(ESellerSizeFormat.DOCENA)).toBe(true);
    });

    it('should return false for invalid size formats', () => {
      expect(isValidSizeFormat(ESellerSizeFormat.KG)).toBe(false);
      expect(isValidSizeFormat(ESellerSizeFormat.L)).toBe(false);
      expect(isValidSizeFormat(ESellerSizeFormat.M)).toBe(false);
      expect(isValidSizeFormat('')).toBe(false);
      expect(isValidSizeFormat(undefined)).toBe(false);
    });
  });

  describe('validateSizeFormatConsistency', () => {
    const mockProducts: IProduct[] = [
      {
        id: '1',
        name: 'Product 1',
        quantity: 1,
        sizeFormat: ESizeFormat.ML,
      } as IProduct,
      {
        id: '2',
        name: 'Product 2',
        quantity: 1,
        sizeFormat: ESizeFormat.ML,
      } as IProduct,
    ];

    it('should return true when all products have the same format as general format', () => {
      expect(validateSizeFormatConsistency(ESizeFormat.ML, mockProducts)).toBe(true);
    });

    it('should return true when gram and milliliter matching products can be converted', () => {
      const mixedProducts: IProduct[] = [
        {
          id: '1',
          name: 'Product 1',
          quantity: 1,
          sizeFormat: ESizeFormat.ML,
        } as IProduct,
        {
          id: '2',
          name: 'Product 2',
          quantity: 1,
          sizeFormat: ESizeFormat.G,
        } as IProduct,
      ];
      expect(validateSizeFormatConsistency(ESizeFormat.ML, mixedProducts)).toBe(true);
      expect(validateSizeFormatConsistency(ESizeFormat.G, mixedProducts)).toBe(true);
    });

    it('should return false when matching products mix milliliters and units', () => {
      const mixedProducts: IProduct[] = [
        {
          id: '1',
          name: 'Product 1',
          quantity: 1,
          sizeFormat: ESizeFormat.ML,
        } as IProduct,
        {
          id: '2',
          name: 'Product 2',
          quantity: 1,
          sizeFormat: ESizeFormat.UD,
        } as IProduct,
      ];
      expect(validateSizeFormatConsistency(ESizeFormat.ML, mixedProducts)).toBe(false);
    });

    it('should return false when general format is not allowed', () => {
      expect(validateSizeFormatConsistency(ESizeFormat.KG, mockProducts)).toBe(false);
    });

    it('should return false when products have no size format', () => {
      const productsWithoutFormat: IProduct[] = [
        {
          id: '1',
          name: 'Product 1',
          quantity: 1,
        } as IProduct,
      ];
      expect(validateSizeFormatConsistency(ESizeFormat.ML, productsWithoutFormat)).toBe(false);
    });
  });

  describe('getStandardSizeFormatName', () => {
    it('should return correct display names', () => {
      expect(getStandardSizeFormatName(ESizeFormat.ML)).toBe('Milliliters (ml)');
      expect(getStandardSizeFormatName(ESizeFormat.G)).toBe('Grams (g)');
      expect(getStandardSizeFormatName(ESizeFormat.UD)).toBe('Units (ud)');
    });
  });
});
