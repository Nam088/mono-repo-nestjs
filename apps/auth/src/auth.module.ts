import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { UserEntity } from '@nam088/entities';
import { RedisModule } from '@nam088/shared/redis';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';

import { buildAuthDatabaseConfig } from './config/database.config';
import { validateAuthEnv } from './config/env';
import { IssueTokenHandler } from './modules/auth/handlers/issue-token.handler';
import { LoginHandler } from './modules/auth/handlers/login.handler';
import { PingHandler } from './modules/auth/handlers/ping.handler';
import { RefreshTokenHandler } from './modules/auth/handlers/refresh-token.handler';
import { RegisterHandler } from './modules/auth/handlers/register.handler';
import { RevokeSessionHandler } from './modules/auth/handlers/revoke-session.handler';
import { ValidateAccessTokenHandler } from './modules/auth/handlers/validate-access-token.handler';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthCoreService } from './auth-core.service';
import { TokenService } from './token.service';

const commandHandlers = [RegisterHandler, LoginHandler, IssueTokenHandler, RefreshTokenHandler, RevokeSessionHandler];
const queryHandlers = [PingHandler, ValidateAccessTokenHandler];

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            cache: true,
            validate: validateAuthEnv,
        }),
        CqrsModule,
        MikroOrmModule.forRootAsync({
            driver: PostgreSqlDriver,
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => buildAuthDatabaseConfig(configService),
        }),
        MikroOrmModule.forFeature([UserEntity]),
        RedisModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                url: configService.get<string>('redisUrl'),
                host: configService.getOrThrow<string>('redisHost'),
                port: configService.getOrThrow<number>('redisPort'),
                username: configService.get<string>('redisUsername'),
                password: configService.get<string>('redisPassword'),
                db: configService.getOrThrow<number>('redisDb'),
            }),
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, AuthCoreService, TokenService, ...commandHandlers, ...queryHandlers],
})
export class AuthModule {}
