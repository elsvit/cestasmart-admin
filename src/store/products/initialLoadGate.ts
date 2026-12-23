type CatalogGate = {
  sellerCatalogReady: Promise<void>;
  genericCatalogReady: Promise<void>;
  markSellerReady: () => void;
  markGenericReady: () => void;
  sellerReady: boolean;
  genericReady: boolean;
};

const GATE_KEY = '__cestaSmartCatalogGate__';
const GENERIC_CATALOG_WAIT_MS = 60000;

function createGate(): CatalogGate {
  let markSellerReady: () => void = () => undefined;
  let markGenericReady: () => void = () => undefined;

  const sellerCatalogReady = new Promise<void>(resolve => {
    markSellerReady = resolve;
  });

  const genericCatalogReady = new Promise<void>(resolve => {
    markGenericReady = resolve;
  });

  return {
    sellerCatalogReady,
    genericCatalogReady,
    markSellerReady,
    markGenericReady,
    sellerReady: false,
    genericReady: false,
  };
}

function getGate(): CatalogGate {
  const globalState = globalThis as typeof globalThis & {
    [GATE_KEY]?: CatalogGate;
  };

  if (!globalState[GATE_KEY]) {
    globalState[GATE_KEY] = createGate();
  }

  return globalState[GATE_KEY];
}

export function resetCatalogGate(): void {
  const globalState = globalThis as typeof globalThis & {
    [GATE_KEY]?: CatalogGate;
  };
  globalState[GATE_KEY] = createGate();
}

export function markSellerCatalogReady(): void {
  const gate = getGate();
  if (gate.sellerReady) {
    return;
  }

  gate.sellerReady = true;
  gate.markSellerReady();
}

export function waitForSellerCatalogLoad(): Promise<void> {
  const gate = getGate();
  if (gate.sellerReady) {
    return Promise.resolve();
  }

  return Promise.race([
    gate.sellerCatalogReady,
    new Promise<void>(resolve => {
      setTimeout(resolve, GENERIC_CATALOG_WAIT_MS);
    }),
  ]);
}

export function markGenericCatalogReady(): void {
  const gate = getGate();
  if (gate.genericReady) {
    return;
  }

  gate.genericReady = true;
  gate.markGenericReady();
}

export function waitForGenericCatalogLoad(): Promise<void> {
  const gate = getGate();
  if (gate.genericReady) {
    return Promise.resolve();
  }

  return Promise.race([
    gate.genericCatalogReady,
    new Promise<void>(resolve => {
      setTimeout(resolve, GENERIC_CATALOG_WAIT_MS);
    }),
  ]);
}
