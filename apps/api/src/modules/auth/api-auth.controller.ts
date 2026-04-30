import { type StandardResponseDto, successResponse } from '@nam088/shared';
import type { AuthPayload, TokenPairResponse } from '@nam088/shared/contracts';
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';

import { ApiEndpoint } from '../../common/decorators/api-endpoint.decorator';
import { JwtAccessGuard } from '../../common/guards/jwt-access.guard';

import {
    AuthTokenResponseDto,
    LoginRequestDto,
    MeResponseDto,
    RefreshTokenRequestDto,
    RefreshTokenResponseDto,
    RegisterRequestDto,
} from './dto/auth-http.dto';
import { ApiAuthService } from './api-auth.service';
import type { AuthenticatedUser } from './current-user.decorator';
import { CurrentUser } from './current-user.decorator';

@Controller('auth')
export class ApiAuthController {
    constructor(private readonly apiAuthService: ApiAuthService) {}

    @Post('register')
    @ApiEndpoint({
        summary: 'Register user and issue token',
        success: [{ payload: { models: [AuthTokenResponseDto] } }],
    })
    async register(@Body() payload: RegisterRequestDto): Promise<StandardResponseDto<AuthPayload>> {
        const data = await this.apiAuthService.register(payload);
        return successResponse(data, 'Registered successfully');
    }

    @Post('login')
    @ApiEndpoint({
        summary: 'Login user and issue token',
        success: [{ payload: { models: [AuthTokenResponseDto] } }],
    })
    async login(@Body() payload: LoginRequestDto): Promise<StandardResponseDto<AuthPayload>> {
        const data = await this.apiAuthService.login(payload);
        return successResponse(data, 'Logged in successfully');
    }

    @Post('refresh')
    @ApiEndpoint({
        summary: 'Refresh access token',
        success: [{ payload: { models: [RefreshTokenResponseDto] } }],
    })
    async refresh(@Body() payload: RefreshTokenRequestDto): Promise<StandardResponseDto<TokenPairResponse>> {
        const data = await this.apiAuthService.refresh(payload);
        return successResponse(data, 'Token refreshed');
    }

    @Get('me')
    @UseGuards(JwtAccessGuard)
    @ApiEndpoint({
        summary: 'Get authenticated user profile',
        auth: [{ type: 'bearer' }],
        success: [{ payload: { models: [MeResponseDto] } }],
    })
    me(@CurrentUser() user: AuthenticatedUser): StandardResponseDto<AuthenticatedUser> {
        return successResponse(user, 'Current user fetched');
    }
}
