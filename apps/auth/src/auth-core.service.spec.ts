import { randomBytes, scryptSync } from 'node:crypto';

import { UserStatus } from '@nam088/entities';
import type { ConfigService } from '@nestjs/config';
import { describe, expect, it, vi } from 'vitest';

import { AuthCoreService } from './auth-core.service';
import type { TokenService } from './token.service';

function createConfigService(): ConfigService {
    const values: Record<string, string | number> = {
        redisPrefix: 'auth',
        jwtRefreshTtlSeconds: 604800,
    };

    return {
        getOrThrow: (key: string) => values[key],
    } as unknown as ConfigService;
}

describe('AuthCoreService', () => {
    it('issues token pair and stores refresh session', async () => {
        const tokenService = {
            signAccessToken: vi.fn().mockReturnValue({
                token: 'access-token',
                expiresAt: 1_000,
            }),
            signRefreshToken: vi.fn().mockReturnValue({
                token: 'refresh-token',
                expiresAt: 2_000,
            }),
        } as unknown as TokenService;
        const redisService = {
            set: vi.fn().mockResolvedValue(undefined),
        };
        const userRepository = {};
        const service = new AuthCoreService(
            userRepository as never,
            tokenService,
            redisService as never,
            createConfigService(),
        );

        const response = await service.issueToken({
            userId: 'user-1',
            email: 'u@example.com',
        });

        expect(response.accessToken).toBe('access-token');
        expect(response.refreshToken).toBe('refresh-token');
        expect(response.sessionId).toBeTruthy();
        expect(redisService.set).toHaveBeenCalledOnce();
    });

    it('returns invalid response for bad access token', () => {
        const tokenService = {
            verifyAccessToken: vi.fn().mockImplementation(() => {
                throw new Error('invalid');
            }),
        } as unknown as TokenService;
        const redisService = {};
        const userRepository = {};
        const service = new AuthCoreService(
            userRepository as never,
            tokenService,
            redisService as never,
            createConfigService(),
        );

        const response = service.validateAccessToken({
            accessToken: 'bad-token',
        });
        return expect(response).resolves.toMatchObject({ valid: false });
    });

    it('registers user and returns auth payload', async () => {
        const tokenService = {
            signAccessToken: vi.fn().mockReturnValue({ token: 'at', expiresAt: 1 }),
            signRefreshToken: vi.fn().mockReturnValue({ token: 'rt', expiresAt: 2 }),
        } as unknown as TokenService;
        const redisService = {
            set: vi.fn().mockResolvedValue(undefined),
        };
        const userRepository = {
            findOne: vi.fn().mockResolvedValue(null),
            create: vi.fn().mockReturnValue({
                id: 'u1',
                username: 'demo',
                email: 'demo@example.com',
                status: UserStatus.ACTIVE,
            }),
            getEntityManager: vi.fn().mockReturnValue({
                persist: vi.fn(),
                flush: vi.fn().mockResolvedValue(undefined),
            }),
        };
        const service = new AuthCoreService(
            userRepository as never,
            tokenService,
            redisService as never,
            createConfigService(),
        );

        const output = await service.register({
            username: 'demo',
            email: 'demo@example.com',
            password: 'StrongPassword123!',
        });

        expect(output.userId).toBe('u1');
        expect(output.accessToken).toBe('at');
        expect(userRepository.getEntityManager).toHaveBeenCalledOnce();
    });

    it('logins active user and returns auth payload', async () => {
        const salt = randomBytes(16).toString('hex');
        const hash = `${salt}:${scryptSync('StrongPassword123!', salt, 64).toString('hex')}`;
        const tokenService = {
            signAccessToken: vi.fn().mockReturnValue({ token: 'at', expiresAt: 1 }),
            signRefreshToken: vi.fn().mockReturnValue({ token: 'rt', expiresAt: 2 }),
        } as unknown as TokenService;
        const redisService = {
            set: vi.fn().mockResolvedValue(undefined),
        };
        const userRepository = {
            findOne: vi.fn().mockResolvedValue({
                id: 'u1',
                username: 'demo',
                email: 'demo@example.com',
                passwordHash: hash,
                status: UserStatus.ACTIVE,
            }),
        };
        const service = new AuthCoreService(
            userRepository as never,
            tokenService,
            redisService as never,
            createConfigService(),
        );

        const output = await service.login({
            email: 'demo@example.com',
            password: 'StrongPassword123!',
        });

        expect(output.userId).toBe('u1');
        expect(output.accessToken).toBe('at');
    });
});
