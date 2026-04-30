import { parseEnv } from '@nam088/shared/config/env';
import { z } from 'zod';

const userEnvSchema = z
    .object({
        USER_RPC_HOST: z.string().min(1).default('127.0.0.1'),
        USER_RPC_PORT: z.coerce.number().int().positive().default(4002),
    })
    .transform((raw) => ({
        userRpcHost: raw.USER_RPC_HOST,
        userRpcPort: raw.USER_RPC_PORT,
    }));

export type UserEnv = z.infer<typeof userEnvSchema>;

export function validateUserEnv(config: Record<string, unknown>): UserEnv {
    return parseEnv(userEnvSchema, config);
}

export const userEnv = validateUserEnv(process.env);
