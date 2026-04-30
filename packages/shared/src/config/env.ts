import type { z } from 'zod';

export function parseEnv<TSchema extends z.ZodTypeAny>(
    schema: TSchema,
    source: unknown = process.env,
): z.infer<TSchema> {
    return schema.parse(source);
}
