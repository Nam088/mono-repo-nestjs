import type {
    AuthPayload,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    TokenPairResponse,
    ValidateAccessTokenResponse,
} from '@nam088/shared/contracts';
import { Injectable } from '@nestjs/common';

import { AppService } from '../../app.service';

@Injectable()
export class ApiAuthService {
    constructor(private readonly appService: AppService) {}

    register(input: RegisterRequest): Promise<AuthPayload> {
        return this.appService.registerAuth(input);
    }

    login(input: LoginRequest): Promise<AuthPayload> {
        return this.appService.loginAuth(input);
    }

    refresh(input: RefreshTokenRequest): Promise<TokenPairResponse> {
        return this.appService.refreshAuthToken(input);
    }

    validateAccessToken(accessToken: string): Promise<ValidateAccessTokenResponse> {
        return this.appService.validateAuthAccessToken({ accessToken });
    }
}
