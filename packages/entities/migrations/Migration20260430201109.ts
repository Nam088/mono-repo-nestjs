import { Migration } from '@mikro-orm/migrations';

export class Migration20260430201109 extends Migration {
    override up(): void | Promise<void> {
        this.addSql(
            `create table "users" ("id" uuid not null, "email" text not null, "username" text not null, "password_hash" text null, "status" text not null default 'pending', "created_at" timestamptz not null, "updated_at" timestamptz not null, "last_login_at" timestamptz null, primary key ("id"));`,
        );
        this.addSql(`create index "users_email_index" on "users" ("email");`);
        this.addSql(`create index "users_username_index" on "users" ("username");`);
        this.addSql(`alter table "users" add constraint "users_username_unique" unique ("username");`);
        this.addSql(`alter table "users" add constraint "users_email_unique" unique ("email");`);
        this.addSql(
            `alter table "users" add constraint "users_status_check" check ("status" in ('active', 'disabled', 'pending'));`,
        );
    }
}
