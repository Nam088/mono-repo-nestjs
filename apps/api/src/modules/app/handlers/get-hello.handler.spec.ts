import { describe, expect, it } from 'vitest';

import { GetHelloHandler } from './get-hello.handler';

describe('GetHelloHandler', () => {
    it('returns hello world message', async () => {
        const handler = new GetHelloHandler();

        await expect(handler.execute()).resolves.toBe('Hello World!');
    });
});
