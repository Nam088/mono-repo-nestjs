import { ApiProperty } from '@nestjs/swagger';

export class RegisterRequestDto {
    @ApiProperty({ example: 'demo_user' })
    username!: string;

    @ApiProperty({ example: 'demo@example.com' })
    email!: string;

    @ApiProperty({ example: 'StrongPassword123!' })
    password!: string;
}

export class LoginRequestDto {
    @ApiProperty({ example: 'demo@example.com' })
    email!: string;

    @ApiProperty({ example: 'StrongPassword123!' })
    password!: string;
}

export class RefreshTokenRequestDto {
    @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
    refreshToken!: string;
}

export class AuthTokenResponseDto {
    @ApiProperty()
    userId!: string;

    @ApiProperty()
    username!: string;

    @ApiProperty()
    email!: string;

    @ApiProperty()
    accessToken!: string;

    @ApiProperty()
    refreshToken!: string;

    @ApiProperty()
    accessTokenExpiresAt!: number;

    @ApiProperty()
    refreshTokenExpiresAt!: number;

    @ApiProperty()
    sessionId!: string;
}

export class RefreshTokenResponseDto {
    @ApiProperty()
    accessToken!: string;

    @ApiProperty()
    refreshToken!: string;

    @ApiProperty()
    accessTokenExpiresAt!: number;

    @ApiProperty()
    refreshTokenExpiresAt!: number;

    @ApiProperty()
    sessionId!: string;
}

export class MeResponseDto {
    @ApiProperty()
    userId!: string;

    @ApiProperty()
    email!: string;

    @ApiProperty()
    sessionId!: string;
}
