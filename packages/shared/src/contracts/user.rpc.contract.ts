export const USER_RPC_CLIENT = 'USER_RPC_CLIENT';

export const USER_RPC_PATTERNS = {
    ping: 'user.ping',
} as const;

export interface UserPingResponse {
    service: 'user';
    status: 'ok';
}
