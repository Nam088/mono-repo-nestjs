import type { TokenPairResponse } from '@nam088/shared/contracts';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';

import { AuthCoreService } from '../../../auth-core.service';
import { RefreshTokenCommand } from '../commands/refresh-token.command';

@CommandHandler(RefreshTokenCommand)
export class RefreshTokenHandler implements ICommandHandler<RefreshTokenCommand, TokenPairResponse> {
    constructor(private readonly authCoreService: AuthCoreService) {}

    execute(command: RefreshTokenCommand): Promise<TokenPairResponse> {
        return this.authCoreService.refreshToken(command.payload);
    }
}
