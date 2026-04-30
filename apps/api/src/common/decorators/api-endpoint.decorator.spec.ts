import { describe, expect, it } from 'vitest';

import { buildApiEndpointResponseDocs, buildApiEndpointSecurityDocs } from './api-endpoint.decorator';

class DemoDto {
    id!: string;
}

class DemoAltDto {
    jobId!: string;
}

describe('buildApiEndpointResponseDocs', () => {
    it('supports multiple success responses', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            defaultErrors: false,
            success: [
                {
                    status: 200,
                    messageExample: 'Ready',
                    payload: {
                        models: [DemoDto],
                    },
                },
                {
                    status: 202,
                    messageExample: 'Accepted',
                    payload: {
                        schema: { type: 'string', example: 'queued' },
                    },
                },
            ],
        });

        expect(docs.models).toEqual([DemoDto]);
        expect(docs.responses).toHaveLength(2);
        expect(docs.responses[0]).toMatchObject({ status: 200 });
        expect(docs.responses[1]).toMatchObject({ status: 202 });
    });

    it('supports paginated success response schema', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [
                {
                    payload: {
                        schema: {
                            type: 'object',
                            properties: { id: { type: 'string' } },
                        },
                        paginated: true,
                    },
                },
            ],
        });

        expect(docs.responses[0]?.schema).toMatchObject({
            required: ['success', 'message', 'data'],
            properties: {
                data: {
                    required: ['items', 'pagination'],
                    properties: {
                        items: {
                            type: 'array',
                        },
                        pagination: {
                            type: 'object',
                            required: ['page', 'limit', 'total', 'totalPages', 'hasNextPage', 'hasPreviousPage'],
                        },
                    },
                },
            },
        });
    });

    it('supports multiple models in same status with oneOf schema', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [{ payload: { models: [DemoDto, DemoAltDto] } }],
        });

        expect(docs.models).toEqual([DemoDto, DemoAltDto]);
        expect(docs.responses[0]).toMatchObject({
            status: 200,
            schema: {
                properties: {
                    data: {
                        oneOf: [
                            { allOf: [{ $ref: '#/components/schemas/DemoDto' }], title: 'DemoDto' },
                            { allOf: [{ $ref: '#/components/schemas/DemoAltDto' }], title: 'DemoAltDto' },
                        ],
                    },
                },
            },
        });
    });

    it('supports named models in same status', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [
                {
                    payload: {
                        models: [
                            { name: 'CreatedUser', model: DemoDto },
                            { name: 'QueuedJob', model: DemoAltDto },
                        ],
                    },
                    autoExampleData: {
                        CreatedUser: { id: 'u_001' },
                        QueuedJob: { jobId: 'job_123' },
                    },
                },
            ],
        });

        expect(docs.models).toEqual([DemoDto, DemoAltDto]);
        expect(docs.responses[0]).toMatchObject({
            status: 200,
            examples: {
                createdUser: {
                    summary: 'CreatedUser response',
                    value: {
                        success: true,
                        message: 'OK',
                        data: { id: 'u_001' },
                        meta: { traceId: 'auto-example' },
                    },
                },
                queuedJob: {
                    summary: 'QueuedJob response',
                    value: {
                        success: true,
                        message: 'OK',
                        data: { jobId: 'job_123' },
                        meta: { traceId: 'auto-example' },
                    },
                },
            },
            schema: {
                properties: {
                    data: {
                        oneOf: [
                            { allOf: [{ $ref: '#/components/schemas/DemoDto' }], title: 'CreatedUser' },
                            { allOf: [{ $ref: '#/components/schemas/DemoAltDto' }], title: 'QueuedJob' },
                        ],
                    },
                },
            },
        });
    });

    it('uses camel-case autoExampleData keys for named model examples', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [
                {
                    payload: {
                        models: [
                            { name: 'Created User', model: DemoDto },
                            { name: 'Queued Job', model: DemoAltDto },
                        ],
                    },
                    autoExampleData: {
                        createdUser: { id: 'u_002' },
                        queuedJob: { jobId: 'job_456' },
                    },
                },
            ],
        });

        expect(docs.responses[0]?.examples).toMatchObject({
            createdUser: {
                value: {
                    data: { id: 'u_002' },
                },
            },
            queuedJob: {
                value: {
                    data: { jobId: 'job_456' },
                },
            },
        });
    });

    it('can disable auto examples', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [{ payload: { models: [DemoDto, DemoAltDto] }, autoExamples: false }],
        });

        expect(docs.responses[0]?.examples).toBeUndefined();
    });

    it('marks root response fields as required', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [{ payload: { models: [DemoDto] } }],
        });

        expect(docs.responses[0]?.schema).toMatchObject({
            required: ['success', 'message', 'data'],
        });
    });

    it('does not auto-fill model example values when swagger examples are missing', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [{ payload: { models: [DemoDto, DemoAltDto] } }],
        });

        expect(docs.responses[0]?.examples).toMatchObject({
            demoDto: {
                value: {
                    data: { _type: 'DemoDto' },
                },
            },
            demoAltDto: {
                value: {
                    data: { _type: 'DemoAltDto' },
                },
            },
        });
    });

    it('supports response without envelope', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [{ envelope: false, payload: { models: [DemoDto] } }],
        });

        expect(docs.responses[0]?.schema).toMatchObject({
            allOf: [{ $ref: '#/components/schemas/DemoDto' }],
            title: 'DemoDto',
        });
    });

    it('supports custom meta schema when envelope enabled', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [
                {
                    payload: { models: [DemoDto] },
                    metaSchema: {
                        type: 'object',
                        properties: { traceId: { type: 'string' } },
                        required: ['traceId'],
                    },
                },
            ],
        });

        expect(docs.responses[0]?.schema).toMatchObject({
            properties: {
                meta: {
                    type: 'object',
                    properties: { traceId: { type: 'string' } },
                    required: ['traceId'],
                },
            },
        });
    });

    it('supports discriminator for union payload', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [
                {
                    payload: {
                        models: [
                            { name: 'CreatedUser', model: DemoDto },
                            { name: 'QueuedJob', model: DemoAltDto },
                        ],
                        discriminator: {
                            propertyName: 'kind',
                            mapping: {
                                created: '#/components/schemas/DemoDto',
                                queued: '#/components/schemas/DemoAltDto',
                            },
                        },
                    },
                },
            ],
        });

        expect(docs.responses[0]?.schema).toMatchObject({
            properties: {
                data: {
                    discriminator: {
                        propertyName: 'kind',
                    },
                },
            },
        });
    });

    it('supports error responses', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [{ payload: { models: [DemoDto] } }],
            errors: [{ status: 400, description: 'Bad request' }],
        });

        expect(docs.responses).toHaveLength(3);
        expect(docs.responses[1]).toMatchObject({
            status: 400,
            description: 'Bad request',
            schema: {
                properties: {
                    success: { example: false },
                    message: { example: 'Bad request' },
                },
            },
        });
        expect(docs.responses[2]).toMatchObject({
            status: 500,
            description: 'Internal server error',
        });
    });

    it('adds default error responses when errors are omitted', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [{ payload: { models: [DemoDto] } }],
        });

        expect(docs.responses.map((response) => response.status)).toEqual([200, 400, 500]);
    });

    it('adds auth default errors when auth is configured', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [{ payload: { models: [DemoDto] } }],
            auth: [{ type: 'bearer' }],
        });

        expect(docs.responses.map((response) => response.status)).toEqual([200, 400, 500, 401, 403]);
    });

    it('allows disabling default errors', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [{ payload: { models: [DemoDto] } }],
            defaultErrors: false,
        });

        expect(docs.responses.map((response) => response.status)).toEqual([200]);
    });

    it('lets explicit errors override default status definitions', () => {
        const docs = buildApiEndpointResponseDocs({
            summary: 'demo',
            success: [{ payload: { models: [DemoDto] } }],
            errors: [{ status: 400, description: 'Custom bad request' }],
        });

        const badRequestResponse = docs.responses.find((response) => response.status === 400);
        expect(badRequestResponse).toMatchObject({
            description: 'Custom bad request',
        });
    });

    it('throws when success is missing', () => {
        expect(() =>
            buildApiEndpointResponseDocs({
                summary: 'demo',
                success: [],
            }),
        ).toThrowError('ApiEndpoint requires at least one success response definition.');
    });
});

describe('buildApiEndpointSecurityDocs', () => {
    it('builds security docs for multiple auth types', () => {
        const docs = buildApiEndpointSecurityDocs({
            summary: 'demo',
            success: [{ payload: { models: [DemoDto] } }],
            auth: [
                { type: 'bearer' },
                { type: 'basic' },
                { type: 'oauth2', schemeName: 'oauth2Main', scopes: ['read:users'] },
                { type: 'apiKey', schemeName: 'api_key' },
                { type: 'custom', schemeName: 'internalAuth', scopes: ['admin'] },
            ],
        });

        expect(docs).toEqual([
            { type: 'bearer', schemeName: 'bearer', scopes: [] },
            { type: 'basic', schemeName: 'basic', scopes: [] },
            { type: 'oauth2', schemeName: 'oauth2Main', scopes: ['read:users'] },
            { type: 'apiKey', schemeName: 'api_key', scopes: [] },
            { type: 'custom', schemeName: 'internalAuth', scopes: ['admin'] },
        ]);
    });
});
