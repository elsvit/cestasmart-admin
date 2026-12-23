import CestaSmartDB from './cestaSmartDB';
import BaseIndexedDB from './baseIndexedDB';

// Create singleton instance
export const cestaSmartDB = new CestaSmartDB();

// Export types and classes
export { default as BaseIndexedDB } from './baseIndexedDB';
export { default as CestaSmartDB } from './cestaSmartDB';
export type { DBConfig, StoreConfig, IndexConfig } from './baseIndexedDB';

// Note: Initialization is now handled by the DatabaseInitializer interceptor
// Remove automatic initialization to prevent conflicts

export default cestaSmartDB;
