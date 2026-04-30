import { describe, expect, it, vi } from 'vitest';

import { AuthController } from './auth.controller';
import type { AuthService } from './auth.service';

describe('AuthController', () => {
    it('delegates ping to service', () => {
        const ping = vi.fn().mockReturnValue({ service: 'auth', status: 'ok' });
        const authService = {
            ping,
        } as unknown as AuthService;
        const controller = new AuthController(authService);

        expect(controller.ping({})).toEqual({ service: 'auth', status: 'ok' });
        expect(ping).toHaveBeenCalledOnce();
    });

    it('delegates issueToken to service', async () => {
        const issueToken = vi.fn().mockResolvedValue({
            accessToken: 'access-token',
            refreshToken: 'refresh-token',
            accessTokenExpiresAt: 1,
            refreshTokenExpiresAt: 2,
            sessionId: 'session-id',
        });
        const authService = {
            issueToken,
        } as unknown as AuthService;
        const controller = new AuthController(authService);

        await expect(controller.issueToken({ userId: 'u1', email: 'u@example.com' })).resolves.toMatchObject({
            accessToken: 'access-token',
            refreshToken: 'refresh-token',
        });
        expect(issueToken).toHaveBeenCalledWith({ userId: 'u1', email: 'u@example.com' });
    });

    it('delegates refresh, revoke and validate methods', async () => {
        const authService = {
            refreshToken: vi.fn().mockResolvedValue({
                accessToken: 'new-access',
                refreshToken: 'new-refresh',
                accessTokenExpiresAt: 1,
                refreshTokenExpiresAt: 2,
                sessionId: 'session-id',
            }),
            revokeSession: vi.fn().mockResolvedValue({ success: true }),
            validateAccessToken: vi.fn().mockReturnValue({
                valid: true,
                userId: 'u1',
                email: 'u@example.com',
                sessionId: 'session-id',
            }),
        } as unknown as AuthService;
        const controller = new AuthController(authService);

        await expect(controller.refreshToken({ refreshToken: 'rt' })).resolves.toMatchObject({
            accessToken: 'new-access',
        });
        await expect(controller.revokeSession({ userId: 'u1', sessionId: 's1' })).resolves.toEqual({
            success: true,
        });
        expect(controller.validateAccessToken({ accessToken: 'at' })).toEqual({
            valid: true,
            userId: 'u1',
            email: 'u@example.com',
            sessionId: 'session-id',
        });
    });
});
