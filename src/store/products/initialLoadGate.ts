let markSellerReady: () => void = () => undefined;
let markGenericReady: () => void = () => undefined;

let sellerCatalogReady: Promise<void> = new Promise(resolve => {
  markSellerReady = resolve;
});

let genericCatalogReady: Promise<void> = new Promise(resolve => {
  markGenericReady = resolve;
});

export function markSellerCatalogReady(): void {
  markSellerReady();
}

export function waitForSellerCatalogLoad(): Promise<void> {
  return sellerCatalogReady;
}

export function markGenericCatalogReady(): void {
  markGenericReady();
}

export function waitForGenericCatalogLoad(): Promise<void> {
  return genericCatalogReady;
}
