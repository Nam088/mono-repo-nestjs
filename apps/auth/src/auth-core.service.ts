import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';

import { InjectRepository } from '@mikro-orm/nestjs';
import type { EntityRepository } from '@mikro-orm/postgresql';
import { UserEntity, UserStatus } from '@nam088/entities';
import type {
    AuthPayload,
    AuthPingResponse,
    IssueTokenRequest,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    RevokeSessionRequest,
    RevokeSessionResponse,
    TokenPairResponse,
    ValidateAccessTokenRequest,
    ValidateAccessTokenResponse,
} from '@nam088/shared/contracts';
import { RedisService } from '@nam088/shared/redis';
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { TokenService } from './token.service';

@Injectable()
export class AuthCoreService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: EntityRepository<UserEntity>,
        private readonly tokenService: TokenService,
        private readonly redisService: RedisService,
        private readonly configService: ConfigService,
    ) {}

    ping(): AuthPingResponse {
        return {
            service: 'auth',
            status: 'ok',
        };
    }

    async issueToken(input: IssueTokenRequest): Promise<TokenPairResponse> {
        const sessionId = randomUUID();
        const refreshJti = randomUUID();

        const accessToken = this.tokenService.signAccessToken({
            sub: input.userId,
            email: input.email,
            sid: sessionId,
            typ: 'access',
        });
        const refreshToken = this.tokenService.signRefreshToken({
            sub: input.userId,
            email: input.email,
            sid: sessionId,
            jti: refreshJti,
            typ: 'refresh',
        });

        await this.storeRefreshSession({
            userId: input.userId,
            sessionId,
            token: refreshToken.token,
        });

        return {
            accessToken: accessToken.token,
            refreshToken: refreshToken.token,
            accessTokenExpiresAt: accessToken.expiresAt,
            refreshTokenExpiresAt: refreshToken.expiresAt,
            sessionId,
        };
    }

    async register(input: RegisterRequest): Promise<AuthPayload> {
        this.validateRegisterInput(input);

        const email = input.email.trim().toLowerCase();
        const username = input.username.trim();

        const existingUser = await this.userRepository.findOne({
            $or: [{ email }, { username }],
        });

        if (existingUser) {
            throw new UnauthorizedException('User already exists');
        }

        const user = this.userRepository.create({
            email,
            username,
            passwordHash: this.hashPassword(input.password),
            status: UserStatus.ACTIVE,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        const entityManager = this.userRepository.getEntityManager();
        entityManager.persist(user);
        await entityManager.flush();

        const tokenPair = await this.issueToken({ userId: user.id, email: user.email });

        return {
            userId: user.id,
            username: user.username,
            email: user.email,
            ...tokenPair,
        };
    }

    async login(input: LoginRequest): Promise<AuthPayload> {
        this.validateLoginInput(input);

        const email = input.email.trim().toLowerCase();
        const user = await this.userRepository.findOne({ email });

        if (!user || !user.passwordHash || !this.verifyPassword(input.password, user.passwordHash)) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if (user.status !== UserStatus.ACTIVE) {
            throw new UnauthorizedException('User is not active');
        }

        const tokenPair = await this.issueToken({ userId: user.id, email: user.email });

        return {
            userId: user.id,
            username: user.username,
            email: user.email,
            ...tokenPair,
        };
    }

    async refreshToken(input: RefreshTokenRequest): Promise<TokenPairResponse> {
        const decoded = this.tokenService.verifyRefreshToken(input.refreshToken);
        const blocked = await this.redisService.get(this.blockRefreshTokenKey(decoded.jti));

        if (blocked) {
            throw new UnauthorizedException('Refresh token is blocked');
        }

        const sessionKey = this.refreshSessionKey(decoded.sub, decoded.sid);
        const storedHash = await this.redisService.get(sessionKey);

        if (!storedHash || storedHash !== this.hashToken(input.refreshToken)) {
            throw new UnauthorizedException('Refresh token is invalid or revoked');
        }

        await this.redisService.del(sessionKey);
        await this.blockRefreshToken(decoded.jti);

        return this.issueToken({ userId: decoded.sub, email: decoded.email });
    }

    async revokeSession(input: RevokeSessionRequest): Promise<RevokeSessionResponse> {
        const deleted = await this.redisService.del(this.refreshSessionKey(input.userId, input.sessionId));
        return { success: deleted > 0 };
    }

    async validateAccessToken(input: ValidateAccessTokenRequest): Promise<ValidateAccessTokenResponse> {
        try {
            const decoded = this.tokenService.verifyAccessToken(input.accessToken);
            const user = await this.userRepository.findOne({ id: decoded.sub });

            if (!user || user.status !== UserStatus.ACTIVE || user.email !== decoded.email) {
                return {
                    valid: false,
                    userId: '',
                    email: '',
                    sessionId: '',
                };
            }

            return {
                valid: true,
                userId: decoded.sub,
                email: decoded.email,
                sessionId: decoded.sid,
            };
        } catch {
            return {
                valid: false,
                userId: '',
                email: '',
                sessionId: '',
            };
        }
    }

    private hashToken(token: string): string {
        return createHash('sha256').update(token).digest('hex');
    }

    private validateRegisterInput(input: RegisterRequest): void {
        const username = input.username?.trim();
        const email = input.email?.trim();
        const password = input.password ?? '';

        if (!username || username.length < 3 || username.length > 30) {
            throw new BadRequestException('Username must be between 3 and 30 characters');
        }

        if (!email || !this.isValidEmail(email)) {
            throw new BadRequestException('Invalid email format');
        }

        if (password.length < 8) {
            throw new BadRequestException('Password must be at least 8 characters');
        }
    }

    private validateLoginInput(input: LoginRequest): void {
        const email = input.email?.trim();
        const password = input.password ?? '';

        if (!email || !this.isValidEmail(email)) {
            throw new BadRequestException('Invalid email format');
        }

        if (!password) {
            throw new BadRequestException('Password is required');
        }
    }

    private isValidEmail(email: string): boolean {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    private hashPassword(password: string): string {
        const salt = randomBytes(16).toString('hex');
        const hash = scryptSync(password, salt, 64).toString('hex');
        return `${salt}:${hash}`;
    }

    private verifyPassword(rawPassword: string, storedHash: string): boolean {
        const [salt, expectedHash] = storedHash.split(':');

        if (!salt || !expectedHash) {
            return false;
        }

        const actualHash = scryptSync(rawPassword, salt, 64);
        const expectedBuffer = Buffer.from(expectedHash, 'hex');

        if (actualHash.length !== expectedBuffer.length) {
            return false;
        }

        return timingSafeEqual(actualHash, expectedBuffer);
    }

    private refreshSessionKey(userId: string, sessionId: string): string {
        const prefix = this.configService.getOrThrow<string>('redisPrefix');
        return `${prefix}:rt:${userId}:${sessionId}`;
    }

    private blockRefreshTokenKey(jti: string): string {
        const prefix = this.configService.getOrThrow<string>('redisPrefix');
        return `${prefix}:rt:block:${jti}`;
    }

    private async blockRefreshToken(jti: string): Promise<void> {
        const refreshTtl = this.configService.getOrThrow<number>('jwtRefreshTtlSeconds');
        await this.redisService.set(this.blockRefreshTokenKey(jti), '1', refreshTtl);
    }

    private async storeRefreshSession(input: { userId: string; sessionId: string; token: string }): Promise<void> {
        const refreshTtl = this.configService.getOrThrow<number>('jwtRefreshTtlSeconds');
        await this.redisService.set(
            this.refreshSessionKey(input.userId, input.sessionId),
            this.hashToken(input.token),
            refreshTtl,
        );
    }
}
