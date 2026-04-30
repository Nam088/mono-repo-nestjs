import { type StandardResponseDto, successResponse } from '@nam088/shared';
import { Controller, Get, Query } from '@nestjs/common';

import { ApiEndpoint } from './common/decorators/api-endpoint.decorator';
import { ShowcaseAsyncResultDto, ShowcaseSyncResultDto } from './common/dto/app-response.dto';

@Controller('api-endpoint-showcase')
export class ApiEndpointShowcaseController {
    @Get('all-features')
    @ApiEndpoint({
        summary: 'Showcase every ApiEndpoint feature in one endpoint',
        description: 'Demonstrates multi-success, errors, envelope, meta schema, discriminator, and multi-auth.',
        auth: [
            { type: 'bearer' },
            { type: 'basic' },
            { type: 'oauth2', schemeName: 'oauth2Main', scopes: ['showcase:read'] },
            { type: 'apiKey', schemeName: 'x-api-key' },
            { type: 'custom', schemeName: 'internalAuth', scopes: ['internal:debug'] },
        ],
        success: [
            {
                status: 200,
                description: 'Synchronous result with wrapped envelope and discriminator.',
                messageExample: 'Showcase sync result',
                metaSchema: {
                    type: 'object',
                    properties: {
                        traceId: { type: 'string', example: 'trace-sync-001' },
                        source: { type: 'string', example: 'showcase-controller' },
                    },
                    required: ['traceId', 'source'],
                },
                payload: {
                    models: [
                        { name: 'SyncResult', model: ShowcaseSyncResultDto },
                        { name: 'AsyncResult', model: ShowcaseAsyncResultDto },
                    ],
                    discriminator: {
                        propertyName: 'kind',
                        mapping: {
                            sync: '#/components/schemas/ShowcaseSyncResultDto',
                            async: '#/components/schemas/ShowcaseAsyncResultDto',
                        },
                    },
                },
                autoExampleData: {
                    SyncResult: { kind: 'sync', userId: 'u_100' },
                    AsyncResult: { kind: 'async', jobId: 'job_999' },
                },
            },
            {
                status: 202,
                description: 'Accepted response without envelope.',
                envelope: false,
                payload: {
                    schema: {
                        type: 'object',
                        required: ['queued', 'requestId'],
                        properties: {
                            queued: { type: 'boolean', example: true },
                            requestId: { type: 'string', example: 'req_123' },
                        },
                    },
                },
                examples: {
                    acceptedNoEnvelope: {
                        summary: 'Queued request',
                        value: { queued: true, requestId: 'req_123' },
                    },
                },
            },
        ],
        errors: [
            { status: 400, description: 'Invalid mode query' },
            { status: 401, description: 'Unauthorized' },
            { status: 403, description: 'Forbidden' },
            {
                status: 429,
                description: 'Rate limit exceeded',
                schema: {
                    type: 'object',
                    required: ['success', 'message', 'retryAfterSeconds'],
                    properties: {
                        success: { type: 'boolean', example: false },
                        message: { type: 'string', example: 'Too many requests' },
                        retryAfterSeconds: { type: 'number', example: 60 },
                    },
                },
            },
        ],
    })
    getAllFeatures(
        @Query('mode') mode?: 'sync' | 'async' | 'queued',
    ): StandardResponseDto<ShowcaseSyncResultDto | ShowcaseAsyncResultDto> | { queued: boolean; requestId: string } {
        if (mode === 'queued') {
            return { queued: true, requestId: 'req_123' };
        }

        if (mode === 'async') {
            return successResponse({ kind: 'async', jobId: 'job_999' }, 'Showcase async result', {
                traceId: 'trace-async-001',
                source: 'showcase-controller',
            });
        }

        return successResponse({ kind: 'sync', userId: 'u_100' }, 'Showcase sync result', {
            traceId: 'trace-sync-001',
            source: 'showcase-controller',
        });
    }

    @Get('paginated')
    @ApiEndpoint({
        summary: 'Showcase paginated payload schema',
        description: 'Demonstrates paginated=true with standard response envelope.',
        success: [
            {
                messageExample: 'Paginated showcase result',
                payload: {
                    models: [ShowcaseSyncResultDto],
                    paginated: true,
                },
            },
        ],
    })
    getPaginatedShowcase(): StandardResponseDto<{
        items: ShowcaseSyncResultDto[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }> {
        return successResponse(
            {
                items: [
                    { kind: 'sync', userId: 'u_101' },
                    { kind: 'sync', userId: 'u_102' },
                ],
                pagination: {
                    page: 1,
                    limit: 10,
                    total: 2,
                    totalPages: 1,
                    hasNextPage: false,
                    hasPreviousPage: false,
                },
            },
            'Paginated showcase result',
        );
    }
}
