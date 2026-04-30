import { describe, expect, it } from 'vitest';

import { ApiEndpointShowcaseController } from './api-endpoint-showcase.controller';

describe('ApiEndpointShowcaseController', () => {
    const controller = new ApiEndpointShowcaseController();

    it('returns wrapped sync response by default', () => {
        expect(controller.getAllFeatures()).toEqual({
            success: true,
            message: 'Showcase sync result',
            data: { kind: 'sync', userId: 'u_100' },
            meta: { traceId: 'trace-sync-001', source: 'showcase-controller' },
        });
    });

    it('returns wrapped async response when mode=async', () => {
        expect(controller.getAllFeatures('async')).toEqual({
            success: true,
            message: 'Showcase async result',
            data: { kind: 'async', jobId: 'job_999' },
            meta: { traceId: 'trace-async-001', source: 'showcase-controller' },
        });
    });

    it('returns plain response when mode=queued', () => {
        expect(controller.getAllFeatures('queued')).toEqual({
            queued: true,
            requestId: 'req_123',
        });
    });

    it('returns wrapped paginated response', () => {
        expect(controller.getPaginatedShowcase()).toEqual({
            success: true,
            message: 'Paginated showcase result',
            data: {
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
            meta: undefined,
        });
    });
});
