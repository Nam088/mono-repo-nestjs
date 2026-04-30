import type { UserPingResponse } from '@nam088/shared/contracts';
import { USER_RPC_PATTERNS } from '@nam088/shared/contracts';
import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

import { UserService } from './user.service';

@Controller()
export class UserController {
    public constructor(private readonly userService: UserService) {}

    @MessagePattern(USER_RPC_PATTERNS.ping)
    ping(): UserPingResponse {
        return this.userService.ping();
    }
}
