# feat/get_products_with_update_price_n_date

- Date: 2027-01-02
- Branch: `feat/get_products_with_update_price_n_date`
- Commits: `8292ce6`, merge `ceda57d` (PR #6)

## Summary

Merged Mercadona and Carrefour catalog downloads into existing products, updating only date and price on products that already exist.

## Changes

- Added `mergeDownloadedSellerCatalog` so existing product fields stay unchanged except price, price per unit, and date.
- Added brand-new downloaded products and kept products missing from the download.
- Re-enabled previously disabled products that appear again.
- Showed a catalog sync modal with new, again-appeared, and missing products.
- Added last date, `isDisabled` switches, and a **To Server** button in that modal.

## Files

- `src/utils/mergeSellerCatalog.ts`
- `src/store/products/sagas.ts`
- `src/store/products/types.ts`
- `src/store/products/products.ts`
- `src/components/modals/CatalogSyncReport/CatalogSyncReportModal.tsx`
- `src/components/pages/Products/Products.tsx`
