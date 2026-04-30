import 'reflect-metadata';

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { MicroserviceOptions } from '@nestjs/microservices';
import { Transport } from '@nestjs/microservices';

import { authRpcConfig } from './config/rpc.config';
import { AuthModule } from './auth.module';

async function bootstrap() {
    const app = await NestFactory.createMicroservice<MicroserviceOptions>(AuthModule, {
        transport: Transport.GRPC,
        options: authRpcConfig.transport,
    });
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

    await app.listen();
}

bootstrap().catch((err) => {
    console.log(err);
});
