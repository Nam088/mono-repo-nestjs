import type { TokenPairResponse } from '@nam088/shared/contracts';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';

import { AuthCoreService } from '../../../auth-core.service';
import { IssueTokenCommand } from '../commands/issue-token.command';

@CommandHandler(IssueTokenCommand)
export class IssueTokenHandler implements ICommandHandler<IssueTokenCommand, TokenPairResponse> {
    constructor(private readonly authCoreService: AuthCoreService) {}

    execute(command: IssueTokenCommand): Promise<TokenPairResponse> {
        return this.authCoreService.issueToken(command.payload);
    }
}
