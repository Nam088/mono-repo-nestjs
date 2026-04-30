import type { RevokeSessionRequest } from '@nam088/shared/contracts';

export class RevokeSessionCommand {
    constructor(public readonly payload: RevokeSessionRequest) {}
}
