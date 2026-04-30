import { AUTH_RPC_CLIENT, USER_RPC_CLIENT } from '@nam088/shared/contracts';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PassportModule } from '@nestjs/passport';
import { TerminusModule } from '@nestjs/terminus';
import { ThrottlerModule } from '@nestjs/throttler';

import { JwtAccessStrategy } from './common/strategies/jwt-access.strategy';
import { validateApiEnv } from './config/env';
import { apiRpcConfig } from './config/rpc.config';
import { GetHelloHandler } from './modules/app/handlers/get-hello.handler';
import { ApiAuthController } from './modules/auth/api-auth.controller';
import { ApiAuthService } from './modules/auth/api-auth.service';
import { ApiEndpointShowcaseController } from './api-endpoint-showcase.controller';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthController } from './health.controller';

const queryHandlers = [GetHelloHandler];

@Module({
    controllers: [AppController, ApiEndpointShowcaseController, HealthController, ApiAuthController],
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            cache: true,
            validate: validateApiEnv,
        }),
        CqrsModule,
        PassportModule.register({ defaultStrategy: 'jwt-access' }),
        TerminusModule,
        ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
        ClientsModule.register([
            {
                name: AUTH_RPC_CLIENT,
                transport: Transport.GRPC,
                options: apiRpcConfig.auth,
            },
            {
                name: USER_RPC_CLIENT,
                transport: Transport.TCP,
                options: apiRpcConfig.user,
            },
        ]),
    ],
    providers: [AppService, ApiAuthService, JwtAccessStrategy, ...queryHandlers],
})
export class AppModule {}
