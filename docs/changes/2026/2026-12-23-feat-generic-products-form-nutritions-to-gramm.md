# feat/generic-products-form-nutritions-to-gramm

- Date: 2026-12-23
- Branch: `feat/generic-products-form-nutritions-to-gramm`
- Commits: `04efa78`

## Summary

Stored generic product nutrition per 100 g and added gram conversion weights for milliliters and units.

## Changes

- Showed nutrition labels as per 100 g.
- Added `weightPer100ml` for milliliter products.
- Kept `weightPerUnit` for unit products.
- Removed the unused `sodium` field from the generic product model and form.
- Updated EN/ES translations for the new weight fields.

## Files

- `src/types/IGenericProduct.ts`
- `src/components/modals/GenericProductForm/`
- `src/store/genericProducts/sagas.ts`
- `public/resources/i18n/base/en.json`
- `public/resources/i18n/base/es.json`
