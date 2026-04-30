import { ApiProperty } from '@nestjs/swagger';

export class HelloResponseDataDto {
    @ApiProperty({ example: 'Hello World!' })
    message!: string;
}

export class AuthPingResponseDataDto {
    @ApiProperty({ example: 'auth' })
    service!: 'auth';

    @ApiProperty({ example: 'ok' })
    status!: 'ok';
}

export class UserPingResponseDataDto {
    @ApiProperty({ example: 'user' })
    service!: 'user';

    @ApiProperty({ example: 'ok' })
    status!: 'ok';
}

export class DemoUserCreatedDataDto {
    @ApiProperty({ example: 'u_001' })
    id!: string;

    @ApiProperty({ example: 'demo@example.com' })
    email!: string;
}

export class DemoQueuedDataDto {
    @ApiProperty({ example: 'job_123' })
    jobId!: string;
}

export class ShowcaseSyncResultDto {
    @ApiProperty({ example: 'sync' })
    kind!: 'sync';

    @ApiProperty({ example: 'u_100' })
    userId!: string;
}

export class ShowcaseAsyncResultDto {
    @ApiProperty({ example: 'async' })
    kind!: 'async';

    @ApiProperty({ example: 'job_999' })
    jobId!: string;
}
