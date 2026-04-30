---
name: add-nestjs-service
description: Add a new NestJS microservice in this monorepo (apps/packages) with RPC contract wiring, API client registration, env config, and verification steps. Use when the user asks to add a new service, microservice, or RPC service.
---

# Add NestJS Service (Monorepo)

Use this workflow to add one new service app under `apps/*` and wire RPC with `api`.

## Preconditions

- Monorepo layout: runnable apps in `apps/*`, shared contracts in `packages/shared/src/contracts`.
- Use package imports: `@nam088/shared`, `@nam088/shared/contracts`, etc.
- Keep service naming consistent across files, env keys, and RPC patterns.

## Input You Must Confirm

- Service name (example: `billing`).
- RPC port (example: `4003`).
- Whether `api` must call this service immediately.

## Implementation Steps

1. Add shared RPC contract:
   - Create `packages/shared/src/contracts/<service>.rpc.contract.ts`.
   - Export `*_RPC_CLIENT`, `*_RPC_PATTERNS`, and ping response type.
   - Re-export in `packages/shared/src/contracts/index.ts`.

2. Create app files:
   - `apps/<service>/src/main.ts`
   - `apps/<service>/src/<service>.module.ts`
   - `apps/<service>/src/<service>.controller.ts`
   - `apps/<service>/src/<service>.service.ts`
   - `apps/<service>/src/config/env.ts`
   - `apps/<service>/src/config/rpc.config.ts`
   - `apps/<service>/tsconfig.app.json`
   - `apps/<service>/package.json`

3. Configure monorepo metadata:
   - Add project entry in `nest-cli.json`.
   - Add project reference in `tsconfig.json` and `tsconfig.build.json`.
   - Add scripts in `package.json`:
     - `build:<service>`
     - `start:<service>`
     - `start:<service>:dev`
     - `start:prod:<service>`
   - Update root `build` script to include `build:<service>` after `build:shared` (keep `npm run build:shared` first).

4. Wire API RPC client (if required):
   - Add `*_RPC_HOST` and `*_RPC_PORT` in `apps/api/src/config/env.ts`.
   - Add service endpoint in `apps/api/src/config/rpc.config.ts`.
   - Register `ClientsModule` entry in `apps/api/src/app.module.ts`.
   - Add `ping<Service>Rpc()` in `apps/api/src/app.service.ts`.
   - Add endpoint in `apps/api/src/app.controller.ts`.
   - Update or add tests in `apps/api/src/app.service.spec.ts`.

5. Validate:
   - Run `npm run lint`
   - Run `npm run typecheck`
   - Run `npm run build`
   - Fix import order via ESLint autofix if needed.

## Contract Template

```ts
export const SERVICE_RPC_CLIENT = 'SERVICE_RPC_CLIENT';

export const SERVICE_RPC_PATTERNS = {
    ping: 'service.ping',
} as const;

export interface ServicePingResponse {
    service: 'service';
    status: 'ok';
}
```

## Done Checklist

- New service app boots as TCP microservice.
- Shared contract is exported from `@nam088/shared/contracts`.
- API can call new service ping endpoint (if requested).
- Lint, typecheck, and build all pass.
