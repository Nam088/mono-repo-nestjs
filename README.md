# ![NestJS](project-logo.png)

> ### NestJS + MikroORM codebase containing real world examples (CRUD, auth, advanced patterns, etc) that adheres to the [RealWorld](https://github.com/gothinkster/realworld-example-apps) API spec.

> Rewrite of https://github.com/lujakob/nestjs-realworld-example-app to MikroORM.

---

# Monorepo structure

```text
apps/
  api/            # NestJS backend app
packages/
  shared/         # Shared libraries for cross-app reuse
```

## `@nam088/shared` (internal package)

- Build output lives under `packages/shared/dist` after `npm run build:shared` (also run automatically as the first step of `npm run build`).
- Import from apps using the package name and subpaths, for example `import { ... } from '@nam088/shared/contracts'` or `@nam088/shared/config/env`.
- The package is emitted as **CommonJS** so Nest `require()` / compiled output interops cleanly.
- **Docker:** the build stage packs `@nam088/shared` via `npm pack`; runtime removes workspace symlinks under `node_modules/@nam088/*` and installs the packed tarball so module resolution matches publish-time package layout.

# Getting started

## Installation

Install dependencies

    yarn

Copy config file and set JsonWebToken secret key

    cp apps/api/src/config.ts.example apps/api/src/config.ts

---

## Database

The example codebase uses [MikroORM](https://mikro-orm.io/) with a MySQL database.

Copy MikroORM config example file for database settings and adjust the connection settings.

    cp apps/api/src/mikro-orm.config.ts.example apps/api/src/mikro-orm.config.ts

Now you can start the application with `yarn start`. It will automatically
create the database and run initial migration that sets up the database
schema.

---

## NPM scripts

- `yarn start` - Start application
- `yarn start:dev` - Start application in watch mode
- `yarn test` - run Vitest test runner
- `npm run build` / `npm run build:shared` - Build shared library and Nest apps (`start:prod:*` expects `dist/apps/<app>/src/main.js` after `npm run build`)
- `yarn start:prod` - Run production build (see root `package.json` `start:prod:*`)

---

## API Specification

This application adheres to the api specifications set by the [Thinkster](https://github.com/gothinkster) team. This helps mix and match any backend with any other frontend without conflicts.

> [Full API Spec](https://github.com/gothinkster/realworld/tree/master/api)

More information regarding the project can be found here https://github.com/gothinkster/realworld

---

## Start application

- `yarn start`
- Test api by browsing to `http://localhost:3000/api/articles`
- View automatically generated swagger api docs by browsing to `http://localhost:3000/docs`
- Run e2e tests from the `gothinkster/realworld` repository with `yarn test:e2e`

---

# Authentication

This applications uses JSON Web Token (JWT) to handle authentication. The token is passed with each request using the `Authorization` header with `Token` scheme. The JWT authentication middleware handles the validation and authentication of the token.
