import { parseEnv } from '@nam088/shared/config/env';
import { z } from 'zod';

const optionalNonEmptyString = z.preprocess(
    (value) => (typeof value === 'string' && value.trim().length === 0 ? undefined : value),
    z.string().min(1).optional(),
);

const authEnvSchema = z
    .object({
        AUTH_GRPC_HOST: z.string().min(1).default('127.0.0.1'),
        AUTH_GRPC_PORT: z.coerce.number().int().positive().default(4001),
        AUTH_JWT_ACCESS_SECRET: z.string().min(16).default('access-secret-change-me'),
        AUTH_JWT_REFRESH_SECRET: z.string().min(16).default('refresh-secret-change-me'),
        AUTH_JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
        AUTH_JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(604800),
        AUTH_REDIS_URL: optionalNonEmptyString,
        AUTH_REDIS_HOST: z.string().min(1).default('127.0.0.1'),
        AUTH_REDIS_PORT: z.coerce.number().int().positive().default(6379),
        AUTH_REDIS_USERNAME: optionalNonEmptyString,
        AUTH_REDIS_PASSWORD: optionalNonEmptyString,
        AUTH_REDIS_DB: z.coerce.number().int().min(0).default(0),
        REDIS_URL: optionalNonEmptyString,
        REDIS_USERNAME: optionalNonEmptyString,
        REDIS_PASSWORD: optionalNonEmptyString,
        REDIS_DB: z.coerce.number().int().min(0).optional(),
        AUTH_REDIS_PREFIX: z.string().min(1).default('auth'),
        AUTH_POSTGRES_HOST: z.string().min(1).default('127.0.0.1'),
        AUTH_POSTGRES_PORT: z.coerce.number().int().positive().default(5432),
        AUTH_POSTGRES_DB: z.string().min(1).default('auth_db'),
        AUTH_POSTGRES_USER: z.string().min(1).default('auth_user'),
        AUTH_POSTGRES_PASSWORD: z.string().min(1).default('auth_password'),
    })
    .transform((raw) => ({
        authGrpcHost: raw.AUTH_GRPC_HOST,
        authGrpcPort: raw.AUTH_GRPC_PORT,
        jwtAccessSecret: raw.AUTH_JWT_ACCESS_SECRET,
        jwtRefreshSecret: raw.AUTH_JWT_REFRESH_SECRET,
        jwtAccessTtlSeconds: raw.AUTH_JWT_ACCESS_TTL_SECONDS,
        jwtRefreshTtlSeconds: raw.AUTH_JWT_REFRESH_TTL_SECONDS,
        redisUrl: raw.AUTH_REDIS_URL ?? raw.REDIS_URL,
        redisHost: raw.AUTH_REDIS_HOST,
        redisPort: raw.AUTH_REDIS_PORT,
        redisUsername: raw.AUTH_REDIS_USERNAME ?? raw.REDIS_USERNAME,
        redisPassword: raw.AUTH_REDIS_PASSWORD ?? raw.REDIS_PASSWORD,
        redisDb: raw.REDIS_DB ?? raw.AUTH_REDIS_DB,
        redisPrefix: raw.AUTH_REDIS_PREFIX,
        postgresHost: raw.AUTH_POSTGRES_HOST,
        postgresPort: raw.AUTH_POSTGRES_PORT,
        postgresDb: raw.AUTH_POSTGRES_DB,
        postgresUser: raw.AUTH_POSTGRES_USER,
        postgresPassword: raw.AUTH_POSTGRES_PASSWORD,
    }));

export type AuthEnv = z.infer<typeof authEnvSchema>;

export function validateAuthEnv(config: Record<string, unknown>): AuthEnv {
    return parseEnv(authEnvSchema, config);
}

export const authEnv = validateAuthEnv(process.env);
