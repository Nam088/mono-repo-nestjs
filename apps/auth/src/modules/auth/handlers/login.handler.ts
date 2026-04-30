import type { AuthPayload } from '@nam088/shared/contracts';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';

import { AuthCoreService } from '../../../auth-core.service';
import { LoginCommand } from '../commands/login.command';

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand, AuthPayload> {
    constructor(private readonly authCoreService: AuthCoreService) {}

    execute(command: LoginCommand): Promise<AuthPayload> {
        return this.authCoreService.login(command.payload);
    }
}
