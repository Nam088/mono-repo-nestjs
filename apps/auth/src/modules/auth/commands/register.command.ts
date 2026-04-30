import type { RegisterRequest } from '@nam088/shared/contracts';

export class RegisterCommand {
    constructor(public readonly payload: RegisterRequest) {}
}
