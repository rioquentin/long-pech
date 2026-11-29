import { Migration } from "@medusajs/framework/mikro-orm/migrations"

export class Migration20261129134125 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `create table if not exists "visit_request" ("id" text not null, "formula" text check ("formula" in ('tasting', 'pass_vigneron', 'group')) not null, "name" text not null, "email" text not null, "phone" text null, "preferred_date" text null, "party_size" integer not null, "message" text null, "status" text check ("status" in ('new', 'confirmed', 'declined')) not null default 'new', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "visit_request_pkey" primary key ("id"));`,
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_visit_request_deleted_at" ON "visit_request" ("deleted_at") WHERE deleted_at IS NULL;`,
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_visit_request_status" ON "visit_request" ("status") WHERE deleted_at IS NULL;`,
    )
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "visit_request" cascade;`)
  }
}
