import { apiEnv } from './env';

export const appConfig = {
    apiPrefix: apiEnv.apiPrefix,
    port: apiEnv.port,
    isProduction: apiEnv.nodeEnv === 'production',
    swaggerEnabled: apiEnv.swaggerEnabled,
};
