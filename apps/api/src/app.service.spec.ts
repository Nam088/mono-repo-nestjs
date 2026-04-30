import { USER_RPC_PATTERNS } from '@nam088/shared/contracts';
import type { QueryBus } from '@nestjs/cqrs';
import type { ClientGrpc, ClientProxy } from '@nestjs/microservices';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';

import { GetHelloQuery } from './modules/app/queries/get-hello.query';
import { AppService } from './app.service';

describe('AppService', () => {
    it('dispatches GetHelloQuery through query bus', async () => {
        const execute = vi.fn().mockResolvedValue('Hello World!');
        const queryBus = { execute } as unknown as QueryBus;
        const authClient = { getService: vi.fn().mockReturnValue({ Ping: vi.fn() }) } as unknown as ClientGrpc;
        const userClient = { send: vi.fn() } as unknown as ClientProxy;

        const service = new AppService(authClient, userClient, queryBus);
        service.onModuleInit();

        await expect(service.getHello()).resolves.toBe('Hello World!');
        expect(execute).toHaveBeenCalledTimes(1);
        expect(execute.mock.calls[0][0]).toBeInstanceOf(GetHelloQuery);
    });

    it('calls auth RPC ping pattern', async () => {
        const response = { service: 'auth', status: 'ok' } as const;
        const Ping = vi.fn().mockReturnValue(of(response));
        const authClient = { getService: vi.fn().mockReturnValue({ Ping }) } as unknown as ClientGrpc;
        const userClient = { send: vi.fn() } as unknown as ClientProxy;
        const queryBus = { execute: vi.fn() } as unknown as QueryBus;

        const service = new AppService(authClient, userClient, queryBus);
        service.onModuleInit();

        await expect(service.pingAuthRpc()).resolves.toEqual(response);
        expect(Ping).toHaveBeenCalledWith({});
    });

    it('calls user RPC ping pattern', async () => {
        const response = { service: 'user', status: 'ok' } as const;
        const send = vi.fn().mockReturnValue(of(response));
        const authClient = { getService: vi.fn().mockReturnValue({ Ping: vi.fn() }) } as unknown as ClientGrpc;
        const userClient = { send } as unknown as ClientProxy;
        const queryBus = { execute: vi.fn() } as unknown as QueryBus;

        const service = new AppService(authClient, userClient, queryBus);
        service.onModuleInit();

        await expect(service.pingUserRpc()).resolves.toEqual(response);
        expect(send).toHaveBeenCalledWith(USER_RPC_PATTERNS.ping, {});
    });
});
