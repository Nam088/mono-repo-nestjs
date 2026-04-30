import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { appConfig } from './app.config';

export function setupSwagger(app: INestApplication): void {
    if (!appConfig.swaggerEnabled) {
        return;
    }

    const config = new DocumentBuilder()
        .setTitle('API Documentation')
        .setDescription('Backend API docs')
        .setVersion('1.0.0')
        .addBearerAuth()
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
}
