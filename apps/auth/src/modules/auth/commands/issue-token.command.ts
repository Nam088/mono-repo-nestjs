import type { IssueTokenRequest } from '@nam088/shared/contracts';

export class IssueTokenCommand {
    constructor(public readonly payload: IssueTokenRequest) {}
}
