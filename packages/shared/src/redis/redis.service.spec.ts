import { describe, expect, it, vi } from 'vitest';

import { RedisService } from './redis.service';

describe('RedisService', () => {
    it('gets and deletes keys via redis client', async () => {
        const redisClient = {
            get: vi.fn().mockResolvedValue('value'),
            del: vi.fn().mockResolvedValue(1),
            set: vi.fn(),
        };
        const service = new RedisService(redisClient as never);

        await expect(service.get('key')).resolves.toBe('value');
        await expect(service.del('key')).resolves.toBe(1);
        expect(redisClient.get).toHaveBeenCalledWith('key');
        expect(redisClient.del).toHaveBeenCalledWith('key');
    });

    it('sets key with and without ttl', async () => {
        const redisClient = {
            get: vi.fn(),
            del: vi.fn(),
            set: vi.fn().mockResolvedValue('OK'),
        };
        const service = new RedisService(redisClient as never);

        await service.set('key1', 'v1');
        await service.set('key2', 'v2', 60);

        expect(redisClient.set).toHaveBeenNthCalledWith(1, 'key1', 'v1');
        expect(redisClient.set).toHaveBeenNthCalledWith(2, 'key2', 'v2', 'EX', 60);
    });
});
