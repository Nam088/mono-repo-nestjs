import { describe, expect, it, vi } from 'vitest';

import type { AppService } from '../../app.service';

import { ApiAuthService } from './api-auth.service';

describe('ApiAuthService', () => {
    it('delegates register/login/refresh to app service', async () => {
        const appService = {
            registerAuth: vi.fn().mockResolvedValue({ userId: 'u1' }),
            loginAuth: vi.fn().mockResolvedValue({ userId: 'u1' }),
            refreshAuthToken: vi.fn().mockResolvedValue({ accessToken: 'a' }),
            validateAuthAccessToken: vi.fn().mockResolvedValue({ valid: true }),
        } as unknown as AppService;

        const service = new ApiAuthService(appService);

        await expect(service.register({ username: 'u', email: 'e', password: 'p' })).resolves.toEqual({ userId: 'u1' });
        await expect(service.login({ email: 'e', password: 'p' })).resolves.toEqual({ userId: 'u1' });
        await expect(service.refresh({ refreshToken: 'rt' })).resolves.toEqual({ accessToken: 'a' });
    });
});
