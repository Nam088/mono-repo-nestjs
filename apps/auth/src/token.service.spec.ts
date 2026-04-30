import type { ConfigService } from '@nestjs/config';
import { describe, expect, it } from 'vitest';

import { TokenService } from './token.service';

const configValues = {
    jwtAccessTtlSeconds: 900,
    jwtRefreshTtlSeconds: 604800,
    jwtAccessSecret: 'access-secret-change-me-123',
    jwtRefreshSecret: 'refresh-secret-change-me-123',
};

function createConfigService(): ConfigService {
    return {
        getOrThrow: (key: keyof typeof configValues) => configValues[key],
    } as unknown as ConfigService;
}

describe('TokenService', () => {
    it('signs and verifies access token', () => {
        const service = new TokenService(createConfigService());
        const signed = service.signAccessToken({
            sub: 'user-1',
            email: 'u@example.com',
            sid: 'session-1',
            typ: 'access',
        });

        const claims = service.verifyAccessToken(signed.token);
        expect(claims.sub).toBe('user-1');
        expect(claims.email).toBe('u@example.com');
        expect(claims.sid).toBe('session-1');
    });

    it('signs and verifies refresh token', () => {
        const service = new TokenService(createConfigService());
        const signed = service.signRefreshToken({
            sub: 'user-1',
            email: 'u@example.com',
            sid: 'session-1',
            jti: 'jti-1',
            typ: 'refresh',
        });

        const claims = service.verifyRefreshToken(signed.token);
        expect(claims.sub).toBe('user-1');
        expect(claims.jti).toBe('jti-1');
        expect(claims.typ).toBe('refresh');
    });
});
