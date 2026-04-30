import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import compression from 'compression';
import helmet from 'helmet';

import { appConfig } from './config/app.config';
import { setupSwagger } from './config/swagger.config';
import { AppModule } from './app.module';

async function bootstrap() {
    const appOptions = { cors: true };
    const app = await NestFactory.create(AppModule, appOptions);
    app.enableShutdownHooks();
    app.use(helmet());
    app.use(compression());
    app.setGlobalPrefix(appConfig.apiPrefix);
    setupSwagger(app);

    await app.listen(appConfig.port);
}

bootstrap().catch((err) => {
    console.log(err);
});
