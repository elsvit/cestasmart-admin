# feat/dish-form-styles

- Date: 2026-12-23
- Branch: `feat/dish-form-styles`
- Commits: `eec66c3`, merge `725a9c0` (PR #3)

## Summary

Restyled the dish form and improved image loading, data-version checks, and dish nutrition calculation.

## Changes

- Updated dish form layout and styles.
- Added dish avatars and cheapest matching-product price helpers.
- Resolved product image URLs through `useResolvedImageUrl`.
- Added server data-version loading for dishes and products.
- Added dish nutrition calculation helpers.

## Files

- `src/components/modals/DishForm/`
- `src/components/pages/Dishes/`
- `src/hooks/useResolvedImageUrl.ts`
- `src/hooks/useGenericProductCheapestPrice.ts`
- `src/services/server/dataVersions.ts`
- `src/utils/calculation.ts`
