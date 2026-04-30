import type { UserPingResponse } from '@nam088/shared/contracts';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserService {
    ping(): UserPingResponse {
        return {
            service: 'user',
            status: 'ok',
        };
    }
}
