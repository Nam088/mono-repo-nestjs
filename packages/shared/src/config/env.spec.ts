import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { parseEnv } from './env.js';

describe('parseEnv', () => {
    it('parses valid env against schema', () => {
        const schema = z.object({ FOO: z.string() });
        expect(parseEnv(schema, { FOO: 'bar' })).toEqual({ FOO: 'bar' });
    });

    it('throws on invalid env', () => {
        const schema = z.object({ FOO: z.string() });
        expect(() => parseEnv(schema, {})).toThrow();
    });
});
