import { randomUUID } from 'node:crypto';

import { Entity, Enum, Index, Property, Unique } from '@mikro-orm/decorators/legacy';

export enum UserStatus {
    ACTIVE = 'active',
    DISABLED = 'disabled',
    PENDING = 'pending',
}

@Entity({ tableName: 'users' })
@Unique({ properties: ['email'] })
@Unique({ properties: ['username'] })
export class UserEntity {
    @Property({ type: 'uuid', primary: true })
    id: string = randomUUID();

    @Index()
    @Property({ type: 'text' })
    email!: string;

    @Index()
    @Property({ type: 'text' })
    username!: string;

    @Property({ type: 'text', nullable: true })
    passwordHash?: string;

    @Enum(() => UserStatus)
    @Property({ type: 'text', default: UserStatus.PENDING })
    status: UserStatus = UserStatus.PENDING;

    @Property({ type: 'timestamptz' })
    createdAt: Date = new Date();

    @Property({ type: 'timestamptz', onUpdate: () => new Date() })
    updatedAt: Date = new Date();

    @Property({ type: 'timestamptz', nullable: true })
    lastLoginAt?: Date;
}
