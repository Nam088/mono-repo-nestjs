import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { ApiAuthService } from '../../modules/auth/api-auth.service';
import type { AuthenticatedUser } from '../../modules/auth/current-user.decorator';

interface AccessTokenClaims {
    sub: string;
    email: string;
    sid: string;
    typ: 'access';
}

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt-access') {
    constructor(
        private readonly apiAuthService: ApiAuthService,
        configService: ConfigService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.getOrThrow<string>('authJwtAccessSecret'),
            passReqToCallback: true,
        });
    }

    async validate(req: Request, payload: AccessTokenClaims): Promise<AuthenticatedUser> {
        if (payload.typ !== 'access') {
            throw new UnauthorizedException('Invalid access token type');
        }

        const accessToken = this.extractBearerToken(req);

        if (!accessToken) {
            throw new UnauthorizedException('Missing access token');
        }

        const validation = await this.apiAuthService.validateAccessToken(accessToken);

        if (!validation.valid) {
            throw new UnauthorizedException('Invalid access token');
        }

        return {
            userId: validation.userId,
            email: validation.email,
            sessionId: validation.sessionId,
        };
    }

    private extractBearerToken(req: Request): string | null {
        const authorization = req.headers.authorization;

        if (!authorization) {
            return null;
        }

        const [scheme, token] = authorization.split(' ');

        if (scheme?.toLowerCase() !== 'bearer' || !token) {
            return null;
        }

        return token;
    }
}
