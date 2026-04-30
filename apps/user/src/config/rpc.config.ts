import { userEnv } from './env';

export const userRpcConfig = {
    host: userEnv.userRpcHost,
    port: userEnv.userRpcPort,
};
