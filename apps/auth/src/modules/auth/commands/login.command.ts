import type { LoginRequest } from '@nam088/shared/contracts';

export class LoginCommand {
    constructor(public readonly payload: LoginRequest) {}
}
