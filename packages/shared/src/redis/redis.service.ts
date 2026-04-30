import { Inject, Injectable } from '@nestjs/common';
import type Redis from 'ioredis';

import { REDIS_CLIENT } from './redis.constants.js';

@Injectable()
export class RedisService {
    constructor(@Inject(REDIS_CLIENT) private readonly redisClient: Redis) {}

    async get(key: string): Promise<string | null> {
        return this.redisClient.get(key);
    }

    async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        if (ttlSeconds && ttlSeconds > 0) {
            await this.redisClient.set(key, value, 'EX', ttlSeconds);
            return;
        }

        await this.redisClient.set(key, value);
    }

    async del(key: string): Promise<number> {
        return this.redisClient.del(key);
    }
}
