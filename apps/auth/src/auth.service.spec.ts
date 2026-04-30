import { describe, expect, it, vi } from 'vitest';

vi.mock('@mikro-orm/decorators/legacy', () => ({
    CreateRequestContext: () => (_target: unknown, _propertyKey: string, descriptor: PropertyDescriptor) => descriptor,
}));

import { AuthService } from './auth.service';

describe('AuthService', () => {
    it('dispatches command/query through buses', async () => {
        const commandBus = {
            execute: vi.fn().mockResolvedValue({
                accessToken: 'access-token',
                refreshToken: 'refresh-token',
                accessTokenExpiresAt: 1_000,
                refreshTokenExpiresAt: 2_000,
                sessionId: 'session-1',
            }),
        };
        const queryBus = {
            execute: vi.fn().mockResolvedValue({ service: 'auth', status: 'ok' }),
        };
        const orm = {
            em: {
                name: 'default',
                fork: vi.fn().mockReturnValue({ name: 'default' }),
            },
        };
        const service = new AuthService(orm as never, commandBus as never, queryBus as never);

        await expect(service.ping()).resolves.toEqual({ service: 'auth', status: 'ok' });
        const response = await service.issueToken({
            userId: 'user-1',
            email: 'u@example.com',
        });
        expect(response.accessToken).toBe('access-token');
        expect(commandBus.execute).toHaveBeenCalledOnce();
    });
});
