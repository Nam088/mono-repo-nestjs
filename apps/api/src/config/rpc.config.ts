import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { AUTH_GRPC_PACKAGE } from '@nam088/shared/contracts';

import { apiEnv } from './env';

const workspaceAuthProtoPath = join(process.cwd(), 'packages/shared/src/contracts/proto/auth.proto');
const packedAuthProtoPath = join(process.cwd(), 'node_modules/@nam088/shared/dist/contracts/proto/auth.proto');

const authProtoPath = existsSync(workspaceAuthProtoPath) ? workspaceAuthProtoPath : packedAuthProtoPath;

export const apiRpcConfig = {
    auth: {
        url: `${apiEnv.authRpcHost}:${apiEnv.authRpcPort}`,
        package: AUTH_GRPC_PACKAGE,
        protoPath: authProtoPath,
    },
    user: {
        host: apiEnv.userRpcHost,
        port: apiEnv.userRpcPort,
    },
};
