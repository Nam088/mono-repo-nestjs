import { MikroORM } from '@mikro-orm/core';
import { CreateRequestContext } from '@mikro-orm/decorators/legacy';
import type {
    AuthPayload,
    AuthPingResponse,
    IssueTokenRequest,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    RevokeSessionRequest,
    RevokeSessionResponse,
    TokenPairResponse,
    ValidateAccessTokenRequest,
    ValidateAccessTokenResponse,
} from '@nam088/shared/contracts';
import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';

import { IssueTokenCommand } from './modules/auth/commands/issue-token.command';
import { LoginCommand } from './modules/auth/commands/login.command';
import { RefreshTokenCommand } from './modules/auth/commands/refresh-token.command';
import { RegisterCommand } from './modules/auth/commands/register.command';
import { RevokeSessionCommand } from './modules/auth/commands/revoke-session.command';
import { PingQuery } from './modules/auth/queries/ping.query';
import { ValidateAccessTokenQuery } from './modules/auth/queries/validate-access-token.query';

@Injectable()
export class AuthService {
    constructor(
        private readonly orm: MikroORM,
        private readonly commandBus: CommandBus,
        private readonly queryBus: QueryBus,
    ) {}

    @CreateRequestContext()
    async ping(): Promise<AuthPingResponse> {
        return await this.queryBus.execute(new PingQuery());
    }

    @CreateRequestContext()
    async register(input: RegisterRequest): Promise<AuthPayload> {
        return await this.commandBus.execute(new RegisterCommand(input));
    }

    @CreateRequestContext()
    async login(input: LoginRequest): Promise<AuthPayload> {
        return await this.commandBus.execute(new LoginCommand(input));
    }

    @CreateRequestContext()
    async issueToken(input: IssueTokenRequest): Promise<TokenPairResponse> {
        return await this.commandBus.execute(new IssueTokenCommand(input));
    }

    @CreateRequestContext()
    async refreshToken(input: RefreshTokenRequest): Promise<TokenPairResponse> {
        return await this.commandBus.execute(new RefreshTokenCommand(input));
    }

    @CreateRequestContext()
    async revokeSession(input: RevokeSessionRequest): Promise<RevokeSessionResponse> {
        return await this.commandBus.execute(new RevokeSessionCommand(input));
    }

    @CreateRequestContext()
    async validateAccessToken(input: ValidateAccessTokenRequest): Promise<ValidateAccessTokenResponse> {
        return await this.queryBus.execute(new ValidateAccessTokenQuery(input));
    }
}
