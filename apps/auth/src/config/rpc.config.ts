import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { AUTH_GRPC_PACKAGE } from '@nam088/shared/contracts';

import { authEnv } from './env';

const workspaceProtoPath = join(process.cwd(), 'packages/shared/src/contracts/proto/auth.proto');
const packedProtoPath = join(process.cwd(), 'node_modules/@nam088/shared/dist/contracts/proto/auth.proto');

const protoPath = existsSync(workspaceProtoPath) ? workspaceProtoPath : packedProtoPath;

export const authRpcConfig = {
    transport: {
        url: `${authEnv.authGrpcHost}:${authEnv.authGrpcPort}`,
        package: AUTH_GRPC_PACKAGE,
        protoPath,
    },
};
