import { NestFactory } from '@nestjs/core';
import type { MicroserviceOptions } from '@nestjs/microservices';
import { Transport } from '@nestjs/microservices';

import { userRpcConfig } from './config/rpc.config';
import { UserModule } from './user.module';

async function bootstrap(): Promise<void> {
    const app = await NestFactory.createMicroservice<MicroserviceOptions>(UserModule, {
        transport: Transport.TCP,
        options: userRpcConfig,
    });

    await app.listen();
}

void bootstrap();
