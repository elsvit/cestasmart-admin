import { useMemo } from 'react';
import { serverService } from '~/services/server/server-service';
import { databaseInitializer } from '~/services/indexDB/databaseInitializer';

export const useServer = () => {
  return useMemo(() => {
    if (!databaseInitializer.isDatabaseInitialized()) {
      console.warn('CestaSmart API requested before database initialization.');
    }
    return serverService;
  }, []);
};
