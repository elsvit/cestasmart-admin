# feat/fill_gp_errors

- Date: 2027-01-02
- Branch: `feat/fill_gp_errors`
- Commits: `47fd7d6`, merge `cca10ab` (PR #5)

## Summary

Added generic product catalog snapshots, an errors file for bad translations or nutrition, and a save button for those files.

## Changes

- Saved `generic_products.json` as the full catalog snapshot.
- Kept `generic_products_candidates.json` as the short Redux snapshot.
- Added `generic_products_errors.json` for incorrect translations or empty nutrition.
- Added **SAVE GENERIC PRODUCTS JSON** on the Products page.
- Improved image fallback and generic product snapshot helpers.

## Files

- `public/resources/products/generic_products.json`
- `public/resources/products/generic_products_candidates.json`
- `public/resources/products/generic_products_errors.json`
- `src/utils/genericProductsSnapshot.ts`
- `src/utils/genericProductCandidates.ts`
- `src/components/pages/Products/components/GenericProductsSection.tsx`
- `src/hooks/useResolvedImageUrl.ts`
- `vite.config.ts`
