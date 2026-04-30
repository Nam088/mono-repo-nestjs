import { type StandardResponseDto, successResponse } from '@nam088/shared';
import type { AuthPingResponse, UserPingResponse } from '@nam088/shared/contracts';
import { Controller, Get, Query } from '@nestjs/common';

import { ApiEndpoint } from './common/decorators/api-endpoint.decorator';
import {
    AuthPingResponseDataDto,
    DemoQueuedDataDto,
    DemoUserCreatedDataDto,
    HelloResponseDataDto,
    UserPingResponseDataDto,
} from './common/dto/app-response.dto';
import { AppService } from './app.service';

@Controller()
export class AppController {
    public constructor(private readonly appService: AppService) {}

    @Get()
    @ApiEndpoint({
        summary: 'Get hello message',
        success: [{ payload: { models: [HelloResponseDataDto] } }],
    })
    async getHello(): Promise<StandardResponseDto<HelloResponseDataDto>> {
        const data = await this.appService.getHello();
        return successResponse({ message: data }, 'Hello fetched');
    }

    @Get('auth/ping')
    @ApiEndpoint({
        summary: 'Ping auth service over RPC',
        success: [{ payload: { models: [AuthPingResponseDataDto] } }],
    })
    async pingAuth(): Promise<StandardResponseDto<AuthPingResponse>> {
        const data = await this.appService.pingAuthRpc();
        return successResponse(data, 'Auth service reachable');
    }

    @Get('user/ping')
    @ApiEndpoint({
        summary: 'Ping user service over RPC',
        success: [{ payload: { models: [UserPingResponseDataDto] } }],
    })
    async pingUser(): Promise<StandardResponseDto<UserPingResponse>> {
        const data = await this.appService.pingUserRpc();
        return successResponse(data, 'User service reachable');
    }

    @Get('demo/users/create')
    @ApiEndpoint({
        summary: 'Demo same-status multiple response models',
        success: [
            {
                description: 'Can return direct result or queued result with same 200 status',
                messageExample: 'Created or Accepted',
                payload: {
                    models: [
                        { name: 'CreatedUser', model: DemoUserCreatedDataDto },
                        { name: 'QueuedJob', model: DemoQueuedDataDto },
                    ],
                    discriminator: {
                        propertyName: 'kind',
                    },
                },
            },
        ],
        errors: [{ status: 400, description: 'Invalid mode query parameter' }],
    })
    createDemoUser(
        @Query('mode') mode?: 'sync' | 'async',
    ): StandardResponseDto<DemoUserCreatedDataDto | DemoQueuedDataDto> {
        if (mode === 'async') {
            return successResponse({ jobId: 'job_123' }, 'Accepted', { traceId: 'async-001' });
        }

        return successResponse({ id: 'u_001', email: 'demo@example.com' }, 'Created', { traceId: 'sync-001' });
    }
}
