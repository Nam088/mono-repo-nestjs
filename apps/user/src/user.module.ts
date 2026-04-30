import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { validateUserEnv } from './config/env';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            cache: true,
            validate: validateUserEnv,
        }),
    ],
    controllers: [UserController],
    providers: [UserService],
})
export class UserModule {}
