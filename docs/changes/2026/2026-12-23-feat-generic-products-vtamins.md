# feat/generic-products-vitamins-minerals

- Date: 2026-12-23
- Branch: `feat/generic-products-vitamins-minerals`
- Commits: `53d615c` (`feat/generic-products-vtamins`), merge `bb6dffc` (PR #2)

## Summary

Imported the full CestaSmart admin application and added vitamins and minerals to generic products.

## Changes

- Brought in the admin UI, Redux store, IndexedDB, and server services.
- Added vitamins and minerals to generic product types, constants, and the product form.
- Added the generic product form, nutrient amount selector, Carrefour extension, and proxy server.
- Switched the project from the CRA/Vite starter toward the current Yarn + Vite admin setup.

## Files

- `src/types/IGenericProduct.ts`
- `src/constants/elements.ts`
- `src/utils/elements.ts`
- `src/components/modals/GenericProductForm/`
- `src/AppRouter.tsx`
- `carrefour-extension/`
- `proxy-server/`
