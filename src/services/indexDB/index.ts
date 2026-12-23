// Export the main database instance
export { cestaSmartDB } from './indexDb';

// Export the initializer
export { databaseInitializer, DatabaseInitializer } from './databaseInitializer';

// Export base classes and types
export { default as BaseIndexedDB } from './baseIndexedDB';
export { default as CestaSmartDB } from './cestaSmartDB';
export type { DBConfig, StoreConfig, IndexConfig } from './baseIndexedDB';

// Export storage services - they have both named exports and default exports
export { dishesStorage } from './storages/dishesStorage';
export { productsStorage } from './storages/productsStorage';
export { default as genericProductStorage } from './storages/genericProductStorage';
export { pricesStorage } from './storages/pricesStorage';

// Also export the named functions for flexibility
export * from './storages/dishesStorage';
export * from './storages/productsStorage';
export * from './storages/genericProductStorage';
export * from './storages/pricesStorage';
