import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261128214543 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "vintage" drop constraint if exists "vintage_cuvee_id_year_unique";`);
    this.addSql(`create table if not exists "cuvee" ("id" text not null, "color" text check ("color" in ('red', 'rose', 'white_dry', 'white_sweet', 'sparkling')) not null, "appellation" text not null default 'Gaillac', "mention" text null, "serving_temperature_min" integer null, "serving_temperature_max" integer null, "food_pairings" text[] not null default '{}', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "cuvee_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_cuvee_deleted_at" ON "cuvee" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "cuvee_grape" ("id" text not null, "variety" text not null, "percentage" integer null, "rank" integer not null default 0, "cuvee_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "cuvee_grape_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_cuvee_grape_cuvee_id" ON "cuvee_grape" ("cuvee_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_cuvee_grape_deleted_at" ON "cuvee_grape" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "vintage" ("id" text not null, "year" integer not null, "abv" real null, "tasting_eye" text null, "tasting_nose" text null, "tasting_palate" text null, "cellaring_until" integer null, "cuvee_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vintage_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vintage_cuvee_id" ON "vintage" ("cuvee_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_vintage_deleted_at" ON "vintage" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_vintage_cuvee_id_year_unique" ON "vintage" ("cuvee_id", "year") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "cuvee_grape" add constraint "cuvee_grape_cuvee_id_foreign" foreign key ("cuvee_id") references "cuvee" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table if exists "vintage" add constraint "vintage_cuvee_id_foreign" foreign key ("cuvee_id") references "cuvee" ("id") on update cascade on delete cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "cuvee_grape" drop constraint if exists "cuvee_grape_cuvee_id_foreign";`);

    this.addSql(`alter table if exists "vintage" drop constraint if exists "vintage_cuvee_id_foreign";`);

    this.addSql(`drop table if exists "cuvee" cascade;`);

    this.addSql(`drop table if exists "cuvee_grape" cascade;`);

    this.addSql(`drop table if exists "vintage" cascade;`);
  }

}
