import type { RevokeSessionResponse } from '@nam088/shared/contracts';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';

import { AuthCoreService } from '../../../auth-core.service';
import { RevokeSessionCommand } from '../commands/revoke-session.command';

@CommandHandler(RevokeSessionCommand)
export class RevokeSessionHandler implements ICommandHandler<RevokeSessionCommand, RevokeSessionResponse> {
    constructor(private readonly authCoreService: AuthCoreService) {}

    execute(command: RevokeSessionCommand): Promise<RevokeSessionResponse> {
        return this.authCoreService.revokeSession(command.payload);
    }
}
