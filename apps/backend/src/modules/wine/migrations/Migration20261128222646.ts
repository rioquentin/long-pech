import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261128222646 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "cuvee" alter column "appellation" drop default;`);
    this.addSql(`alter table if exists "cuvee" alter column "appellation" type text using ("appellation"::text);`);
    this.addSql(`alter table if exists "cuvee" alter column "appellation" drop not null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "cuvee" alter column "appellation" type text using ("appellation"::text);`);
    this.addSql(`alter table if exists "cuvee" alter column "appellation" set default 'Gaillac';`);
    this.addSql(`alter table if exists "cuvee" alter column "appellation" set not null;`);
  }

}
