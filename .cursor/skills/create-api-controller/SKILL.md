---
name: create-api-controller
description: Create a new API controller in apps/api with ApiEndpoint documentation, DTO wiring, module registration, unit tests, and verification commands. Use when the user asks to add a new controller, route group, or endpoint controller in the API app.
disable-model-invocation: true
---

# Create API Controller

Use this workflow when adding a new controller under `apps/api/src`.

## Required Inputs

- Controller name and route prefix.
- Endpoint list (method, path, query/body fields).
- Response shapes and whether envelope is required.
- Auth requirements per endpoint.

## Implementation Steps

1. Create controller file:
   - Path: `apps/api/src/<name>.controller.ts`
   - Add Nest route handlers and `ApiEndpoint` on each JSON endpoint.

2. Add response DTOs:
   - Add/reuse DTOs in `apps/api/src/common/dto/app-response.dto.ts` (or split DTO file if large).
   - Use `@ApiProperty({ example: ... })` for stable Swagger examples.

3. Configure `ApiEndpoint` correctly:
   - `success` is required.
   - Prefer `defaultErrors` (implicit) unless custom errors are needed.
   - Use `auth` for Swagger security docs.
   - Use `payload.paginated: true` for paginated responses.
   - Use `discriminator` only when runtime payload includes that field.

4. Register controller:
   - Add controller class to `controllers` in `apps/api/src/app.module.ts`.

5. Add tests:
   - Create/update `apps/api/src/<name>.controller.spec.ts`.
   - Cover each endpoint branch and response shape.

6. Verify before finalizing:
   - `npm run test`
   - `npm run lint -- --max-warnings=0`
   - `npm run typecheck`

## Output Checklist

- Controller compiles and is registered in module.
- Swagger docs reflect runtime response behavior.
- Tests cover new logic and pass.
- Lint and typecheck pass.
