import type { DynamicModule } from '@nestjs/common';
import { Global, Module } from '@nestjs/common';
import type { FactoryProvider } from '@nestjs/common/interfaces/modules/provider.interface';
import Redis from 'ioredis';

import { REDIS_CLIENT } from './redis.constants.js';
import type { RedisModuleOptions } from './redis.interfaces.js';
import { RedisService } from './redis.service.js';

@Global()
@Module({})
export class RedisModule {
    static forRootAsync(options: {
        inject?: FactoryProvider['inject'];
        useFactory: (...args: any[]) => RedisModuleOptions | Promise<RedisModuleOptions>;
    }): DynamicModule {
        const redisClientProvider: FactoryProvider = {
            provide: REDIS_CLIENT,
            inject: options.inject ?? [],
            useFactory: async (...args: unknown[]) => {
                const redisOptions = await options.useFactory(...args);

                if (redisOptions.url) {
                    const client = new Redis(redisOptions.url, {
                        username: redisOptions.username,
                        password: redisOptions.password,
                        db: redisOptions.db,
                    });
                    client.on('error', (error) => {
                        console.error('[RedisModule] connection error:', error.message);
                    });
                    return client;
                }

                const client = new Redis({
                    host: redisOptions.host,
                    port: redisOptions.port,
                    username: redisOptions.username,
                    password: redisOptions.password,
                    db: redisOptions.db,
                });
                client.on('error', (error) => {
                    console.error('[RedisModule] connection error:', error.message);
                });
                return client;
            },
        };

        return {
            module: RedisModule,
            providers: [redisClientProvider, RedisService],
            exports: [REDIS_CLIENT, RedisService],
        };
    }
}
