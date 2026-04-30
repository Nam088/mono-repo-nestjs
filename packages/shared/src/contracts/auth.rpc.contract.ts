export const AUTH_RPC_CLIENT = 'AUTH_RPC_CLIENT';
export const AUTH_GRPC_PACKAGE = 'auth.v1';
export const AUTH_GRPC_SERVICE = 'AuthService';

export const AUTH_GRPC_METHODS = {
    ping: 'Ping',
    register: 'Register',
    login: 'Login',
    issueToken: 'IssueToken',
    refreshToken: 'RefreshToken',
    revokeSession: 'RevokeSession',
    validateAccessToken: 'ValidateAccessToken',
} as const;

export type AuthPingRequest = Record<string, never>;

export interface AuthPingResponse {
    service: string;
    status: string;
}

export interface IssueTokenRequest {
    userId: string;
    email: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface TokenPairResponse {
    accessToken: string;
    refreshToken: string;
    accessTokenExpiresAt: number;
    refreshTokenExpiresAt: number;
    sessionId: string;
}

export interface AuthPayload extends TokenPairResponse {
    userId: string;
    username: string;
    email: string;
}

export interface RefreshTokenRequest {
    refreshToken: string;
}

export interface RevokeSessionRequest {
    userId: string;
    sessionId: string;
}

export interface RevokeSessionResponse {
    success: boolean;
}

export interface ValidateAccessTokenRequest {
    accessToken: string;
}

export interface ValidateAccessTokenResponse {
    valid: boolean;
    userId: string;
    email: string;
    sessionId: string;
}
