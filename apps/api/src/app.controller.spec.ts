import type { AuthPingResponse, UserPingResponse } from '@nam088/shared/contracts';
import { describe, expect, it, vi } from 'vitest';

import { AppController } from './app.controller';
import type { AppService } from './app.service';

describe('AppController', () => {
    it('wraps hello response in standard dto', async () => {
        const appService: Pick<AppService, 'getHello' | 'pingAuthRpc' | 'pingUserRpc'> = {
            getHello: vi.fn().mockResolvedValue('Hello World!'),
            pingAuthRpc: vi.fn(),
            pingUserRpc: vi.fn(),
        };
        const controller = new AppController(appService as AppService);

        await expect(controller.getHello()).resolves.toEqual({
            success: true,
            message: 'Hello fetched',
            data: { message: 'Hello World!' },
            meta: undefined,
        });
    });

    it('wraps auth ping response in standard dto', async () => {
        const authPing: AuthPingResponse = { service: 'auth', status: 'ok' };
        const appService: Pick<AppService, 'getHello' | 'pingAuthRpc' | 'pingUserRpc'> = {
            getHello: vi.fn(),
            pingAuthRpc: vi.fn().mockResolvedValue(authPing),
            pingUserRpc: vi.fn(),
        };
        const controller = new AppController(appService as AppService);

        await expect(controller.pingAuth()).resolves.toEqual({
            success: true,
            message: 'Auth service reachable',
            data: authPing,
            meta: undefined,
        });
    });

    it('wraps user ping response in standard dto', async () => {
        const userPing: UserPingResponse = { service: 'user', status: 'ok' };
        const appService: Pick<AppService, 'getHello' | 'pingAuthRpc' | 'pingUserRpc'> = {
            getHello: vi.fn(),
            pingAuthRpc: vi.fn(),
            pingUserRpc: vi.fn().mockResolvedValue(userPing),
        };
        const controller = new AppController(appService as AppService);

        await expect(controller.pingUser()).resolves.toEqual({
            success: true,
            message: 'User service reachable',
            data: userPing,
            meta: undefined,
        });
    });

    it('returns sync demo success by default', () => {
        const appService: Pick<AppService, 'getHello' | 'pingAuthRpc' | 'pingUserRpc'> = {
            getHello: vi.fn(),
            pingAuthRpc: vi.fn(),
            pingUserRpc: vi.fn(),
        };
        const controller = new AppController(appService as AppService);

        expect(controller.createDemoUser()).toEqual({
            success: true,
            message: 'Created',
            data: { id: 'u_001', email: 'demo@example.com' },
            meta: { traceId: 'sync-001' },
        });
    });

    it('returns async demo accepted response when mode=async', () => {
        const appService: Pick<AppService, 'getHello' | 'pingAuthRpc' | 'pingUserRpc'> = {
            getHello: vi.fn(),
            pingAuthRpc: vi.fn(),
            pingUserRpc: vi.fn(),
        };
        const controller = new AppController(appService as AppService);

        expect(controller.createDemoUser('async')).toEqual({
            success: true,
            message: 'Accepted',
            data: { jobId: 'job_123' },
            meta: { traceId: 'async-001' },
        });
    });
});
