import type {
    AuthPayload,
    AuthPingResponse,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    TokenPairResponse,
    UserPingResponse,
    ValidateAccessTokenRequest,
    ValidateAccessTokenResponse,
} from '@nam088/shared/contracts';
import { AUTH_GRPC_SERVICE, AUTH_RPC_CLIENT, USER_RPC_CLIENT, USER_RPC_PATTERNS } from '@nam088/shared/contracts';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import type { ClientGrpc, ClientProxy } from '@nestjs/microservices';
import type { Observable } from 'rxjs';
import { firstValueFrom } from 'rxjs';

import { GetHelloQuery } from './modules/app/queries/get-hello.query';

interface AuthGrpcClient {
    Ping(data: Record<string, never>): Observable<AuthPingResponse>;
    Register(data: RegisterRequest): Observable<AuthPayload>;
    Login(data: LoginRequest): Observable<AuthPayload>;
    RefreshToken(data: RefreshTokenRequest): Observable<TokenPairResponse>;
    ValidateAccessToken(data: ValidateAccessTokenRequest): Observable<ValidateAccessTokenResponse>;
}

@Injectable()
export class AppService implements OnModuleInit {
    private authGrpcService!: AuthGrpcClient;

    public constructor(
        @Inject(AUTH_RPC_CLIENT) private readonly authClient: ClientGrpc,
        @Inject(USER_RPC_CLIENT) private readonly userClient: ClientProxy,
        private readonly queryBus: QueryBus,
    ) {}

    onModuleInit(): void {
        this.authGrpcService = this.authClient.getService<AuthGrpcClient>(AUTH_GRPC_SERVICE);
    }

    async getHello(): Promise<string> {
        return this.queryBus.execute(new GetHelloQuery());
    }

    async pingAuthRpc(): Promise<AuthPingResponse> {
        return firstValueFrom(this.authGrpcService.Ping({}));
    }

    async registerAuth(input: RegisterRequest): Promise<AuthPayload> {
        return firstValueFrom(this.authGrpcService.Register(input));
    }

    async loginAuth(input: LoginRequest): Promise<AuthPayload> {
        return firstValueFrom(this.authGrpcService.Login(input));
    }

    async refreshAuthToken(input: RefreshTokenRequest): Promise<TokenPairResponse> {
        return firstValueFrom(this.authGrpcService.RefreshToken(input));
    }

    async validateAuthAccessToken(input: ValidateAccessTokenRequest): Promise<ValidateAccessTokenResponse> {
        return firstValueFrom(this.authGrpcService.ValidateAccessToken(input));
    }

    async pingUserRpc(): Promise<UserPingResponse> {
        return firstValueFrom(this.userClient.send(USER_RPC_PATTERNS.ping, {}));
    }
}
