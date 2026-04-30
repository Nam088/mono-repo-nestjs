import type { AuthPayload, AuthPingRequest, AuthPingResponse } from '@nam088/shared/contracts';
import { AUTH_GRPC_METHODS, AUTH_GRPC_SERVICE } from '@nam088/shared/contracts';
import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';

import {
    IssueTokenDto,
    LoginDto,
    RefreshTokenDto,
    RegisterDto,
    RevokeSessionDto,
    ValidateAccessTokenDto,
} from './common/dto/auth.dto';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
    public constructor(private readonly authService: AuthService) {}

    @GrpcMethod(AUTH_GRPC_SERVICE, AUTH_GRPC_METHODS.ping)
    ping(_: AuthPingRequest): Promise<AuthPingResponse> {
        return this.authService.ping();
    }

    @GrpcMethod(AUTH_GRPC_SERVICE, AUTH_GRPC_METHODS.register)
    register(payload: RegisterDto): Promise<AuthPayload> {
        return this.authService.register(payload);
    }

    @GrpcMethod(AUTH_GRPC_SERVICE, AUTH_GRPC_METHODS.login)
    login(payload: LoginDto): Promise<AuthPayload> {
        return this.authService.login(payload);
    }

    @GrpcMethod(AUTH_GRPC_SERVICE, AUTH_GRPC_METHODS.issueToken)
    issueToken(payload: IssueTokenDto) {
        return this.authService.issueToken(payload);
    }

    @GrpcMethod(AUTH_GRPC_SERVICE, AUTH_GRPC_METHODS.refreshToken)
    refreshToken(payload: RefreshTokenDto) {
        return this.authService.refreshToken(payload);
    }

    @GrpcMethod(AUTH_GRPC_SERVICE, AUTH_GRPC_METHODS.revokeSession)
    revokeSession(payload: RevokeSessionDto) {
        return this.authService.revokeSession(payload);
    }

    @GrpcMethod(AUTH_GRPC_SERVICE, AUTH_GRPC_METHODS.validateAccessToken)
    validateAccessToken(payload: ValidateAccessTokenDto) {
        return this.authService.validateAccessToken(payload);
    }
}
