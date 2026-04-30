import { join } from 'node:path';

import { Migrator } from '@mikro-orm/migrations';
import { defineConfig } from '@mikro-orm/postgresql';

import { UserEntity } from './src/user.entity';

export default defineConfig({
    host: process.env.AUTH_POSTGRES_HOST ?? '127.0.0.1',
    port: Number(process.env.AUTH_POSTGRES_PORT ?? 5433),
    dbName: process.env.AUTH_POSTGRES_DB ?? 'app_db',
    user: process.env.AUTH_POSTGRES_USER ?? 'app_user',
    password: process.env.AUTH_POSTGRES_PASSWORD ?? 'app_password',
    entities: [UserEntity],
    extensions: [Migrator],
    migrations: {
        path: join(process.cwd(), 'packages/entities/migrations'),
        pathTs: join(process.cwd(), 'packages/entities/migrations'),
        transactional: true,
        allOrNothing: true,
    },
});
