import type { ValidateAccessTokenResponse } from '@nam088/shared/contracts';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import { AuthCoreService } from '../../../auth-core.service';
import { ValidateAccessTokenQuery } from '../queries/validate-access-token.query';

@QueryHandler(ValidateAccessTokenQuery)
export class ValidateAccessTokenHandler implements IQueryHandler<
    ValidateAccessTokenQuery,
    ValidateAccessTokenResponse
> {
    constructor(private readonly authCoreService: AuthCoreService) {}

    async execute(query: ValidateAccessTokenQuery): Promise<ValidateAccessTokenResponse> {
        return this.authCoreService.validateAccessToken(query.payload);
    }
}
