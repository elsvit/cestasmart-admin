import { cestaSmartDB } from './indexDb';
import { apiGetNow } from '~/services/server/http';

class DatabaseInitializer {
  private static instance: DatabaseInitializer;
  private isInitialized: boolean = false;
  private initializationPromise: Promise<void> | null = null;

  private constructor() {}

  public static getInstance(): DatabaseInitializer {
    if (!DatabaseInitializer.instance) {
      DatabaseInitializer.instance = new DatabaseInitializer();
    }
    return DatabaseInitializer.instance;
  }

  /**
   * Initialize the database if it hasn't been initialized yet
   * This method is idempotent - it won't initialize again if already done
   */
  public async initialize(): Promise<void> {
    // If already initialized, return immediately
    if (this.isInitialized) {
      return;
    }

    // If initialization is in progress, wait for it
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    // Start initialization
    this.initializationPromise = this.performInitialization();

    try {
      await this.initializationPromise;
      this.isInitialized = true;
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      // Reset the promise so it can be retried
      this.initializationPromise = null;
      throw error;
    }
  }

  /**
   * Perform the actual initialization
   */
  private async performInitialization(): Promise<void> {
    try {
      // Initialize IndexedDB
      await cestaSmartDB.init();

      try {
        await apiGetNow('/api/health', 8000);
        console.log('✅ CestaSmart API connection is ready');
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.warn('⚠️ CestaSmart API connection test failed:', message);
      }
    } catch (error) {
      console.error('❌ Error during database initialization:', error);
      throw error;
    }
  }

  /**
   * Check if the database is initialized
   */
  public isDatabaseInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Reset the initialization state (useful for testing or re-initialization)
   */
  public reset(): void {
    this.isInitialized = false;
    this.initializationPromise = null;
  }

  /**
   * Get the current initialization status
   */
  public getStatus(): {
    isInitialized: boolean;
    isInitializing: boolean;
  } {
    return {
      isInitialized: this.isInitialized,
      isInitializing: !!this.initializationPromise,
    };
  }
}

// Export singleton instance
export const databaseInitializer = DatabaseInitializer.getInstance();

// Export the class for testing
export { DatabaseInitializer };
