import type { RefreshTokenRequest } from '@nam088/shared/contracts';

export class RefreshTokenCommand {
    constructor(public readonly payload: RefreshTokenRequest) {}
}
