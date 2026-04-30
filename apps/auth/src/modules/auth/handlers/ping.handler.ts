import type { AuthPingResponse } from '@nam088/shared/contracts';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import { AuthCoreService } from '../../../auth-core.service';
import { PingQuery } from '../queries/ping.query';

@QueryHandler(PingQuery)
export class PingHandler implements IQueryHandler<PingQuery, AuthPingResponse> {
    constructor(private readonly authCoreService: AuthCoreService) {}

    async execute(): Promise<AuthPingResponse> {
        return Promise.resolve(this.authCoreService.ping());
    }
}
