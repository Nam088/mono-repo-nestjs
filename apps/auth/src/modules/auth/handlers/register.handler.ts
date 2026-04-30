import type { AuthPayload } from '@nam088/shared/contracts';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';

import { AuthCoreService } from '../../../auth-core.service';
import { RegisterCommand } from '../commands/register.command';

@CommandHandler(RegisterCommand)
export class RegisterHandler implements ICommandHandler<RegisterCommand, AuthPayload> {
    constructor(private readonly authCoreService: AuthCoreService) {}

    execute(command: RegisterCommand): Promise<AuthPayload> {
        return this.authCoreService.register(command.payload);
    }
}
