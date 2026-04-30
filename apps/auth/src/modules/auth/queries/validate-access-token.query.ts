import type { ValidateAccessTokenRequest } from '@nam088/shared/contracts';

export class ValidateAccessTokenQuery {
    constructor(public readonly payload: ValidateAccessTokenRequest) {}
}
