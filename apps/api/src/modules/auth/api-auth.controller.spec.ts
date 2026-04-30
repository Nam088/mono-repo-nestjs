import { describe, expect, it, vi } from 'vitest';

import { ApiAuthController } from './api-auth.controller';
import type { ApiAuthService } from './api-auth.service';

describe('ApiAuthController', () => {
    it('wraps register and login responses', async () => {
        const apiAuthService = {
            register: vi.fn().mockResolvedValue({ userId: 'u1', username: 'u', email: 'e', accessToken: 'a' }),
            login: vi.fn().mockResolvedValue({ userId: 'u1', username: 'u', email: 'e', accessToken: 'a' }),
            refresh: vi.fn().mockResolvedValue({ accessToken: 'a2', refreshToken: 'r2' }),
        } as unknown as ApiAuthService;

        const controller = new ApiAuthController(apiAuthService);
        await expect(controller.register({ username: 'u', email: 'e', password: 'p' })).resolves.toMatchObject({
            success: true,
            message: 'Registered successfully',
        });
        await expect(controller.login({ email: 'e', password: 'p' })).resolves.toMatchObject({
            success: true,
            message: 'Logged in successfully',
        });
    });
});
