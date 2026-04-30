import { join } from 'node:path';

import { Migrator } from '@mikro-orm/migrations';
import type { Options } from '@mikro-orm/postgresql';
import { defineConfig } from '@mikro-orm/postgresql';
import { UserEntity } from '@nam088/entities';
import type { ConfigService } from '@nestjs/config';

export function buildAuthDatabaseConfig(configService: ConfigService): Options {
    return defineConfig({
        host: configService.getOrThrow<string>('postgresHost'),
        port: configService.getOrThrow<number>('postgresPort'),
        dbName: configService.getOrThrow<string>('postgresDb'),
        user: configService.getOrThrow<string>('postgresUser'),
        password: configService.getOrThrow<string>('postgresPassword'),
        entities: [UserEntity],
        extensions: [Migrator],
        migrations: {
            path: join(process.cwd(), 'packages/entities/migrations'),
            pathTs: join(process.cwd(), 'packages/entities/migrations'),
            transactional: true,
            allOrNothing: true,
        },
        debug: false,
    }) as Options;
}
