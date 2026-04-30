import { parseEnv } from '@nam088/shared/config/env';
import { z } from 'zod';

const nodeEnvSchema = z.enum(['development', 'test', 'production']).default('development');

const apiEnvSchema = z
    .object({
        NODE_ENV: nodeEnvSchema.optional(),
        PORT: z.coerce.number().int().positive().default(3000),
        API_PREFIX: z.string().min(1).default('api'),
        AUTH_RPC_HOST: z.string().min(1).default('127.0.0.1'),
        AUTH_RPC_PORT: z.coerce.number().int().positive().default(4001),
        AUTH_JWT_ACCESS_SECRET: z.string().min(16).default('access-secret-change-me'),
        USER_RPC_HOST: z.string().min(1).default('127.0.0.1'),
        USER_RPC_PORT: z.coerce.number().int().positive().default(4002),
        SWAGGER_ENABLED: z.string().optional(),
    })
    .transform((raw) => {
        const nodeEnv = raw.NODE_ENV ?? 'development';
        const swaggerEnabled = raw.SWAGGER_ENABLED
            ? ['1', 'true', 'yes', 'on'].includes(raw.SWAGGER_ENABLED.toLowerCase())
            : nodeEnv !== 'production';

        return {
            nodeEnv,
            port: raw.PORT,
            apiPrefix: raw.API_PREFIX,
            authRpcHost: raw.AUTH_RPC_HOST,
            authRpcPort: raw.AUTH_RPC_PORT,
            authJwtAccessSecret: raw.AUTH_JWT_ACCESS_SECRET,
            userRpcHost: raw.USER_RPC_HOST,
            userRpcPort: raw.USER_RPC_PORT,
            swaggerEnabled,
        };
    });

export type ApiEnv = z.infer<typeof apiEnvSchema>;

export function validateApiEnv(config: Record<string, unknown>): ApiEnv {
    return parseEnv(apiEnvSchema, config);
}

export const apiEnv = validateApiEnv(process.env);
