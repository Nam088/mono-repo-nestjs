import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { sign, verify } from 'jsonwebtoken';

export interface AccessTokenClaims {
    sub: string;
    email: string;
    sid: string;
    typ: 'access';
}

export interface RefreshTokenClaims {
    sub: string;
    email: string;
    sid: string;
    jti: string;
    typ: 'refresh';
}

@Injectable()
export class TokenService {
    constructor(private readonly configService: ConfigService) {}

    signAccessToken(payload: AccessTokenClaims): { token: string; expiresAt: number } {
        const ttlSeconds = this.configService.getOrThrow<number>('jwtAccessTtlSeconds');
        const secret = this.configService.getOrThrow<string>('jwtAccessSecret');
        const expiresAt = Date.now() + ttlSeconds * 1000;

        const token = sign(payload, secret, {
            algorithm: 'HS256',
            expiresIn: ttlSeconds,
        });

        return { token, expiresAt };
    }

    signRefreshToken(payload: RefreshTokenClaims): { token: string; expiresAt: number } {
        const ttlSeconds = this.configService.getOrThrow<number>('jwtRefreshTtlSeconds');
        const secret = this.configService.getOrThrow<string>('jwtRefreshSecret');
        const expiresAt = Date.now() + ttlSeconds * 1000;

        const token = sign(payload, secret, {
            algorithm: 'HS256',
            expiresIn: ttlSeconds,
        });

        return { token, expiresAt };
    }

    verifyAccessToken(token: string): AccessTokenClaims {
        const secret = this.configService.getOrThrow<string>('jwtAccessSecret');
        return verify(token, secret) as AccessTokenClaims;
    }

    verifyRefreshToken(token: string): RefreshTokenClaims {
        const secret = this.configService.getOrThrow<string>('jwtRefreshSecret');
        return verify(token, secret) as RefreshTokenClaims;
    }
}
