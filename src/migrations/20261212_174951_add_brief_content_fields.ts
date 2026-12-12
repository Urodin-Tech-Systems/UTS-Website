import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_enquiries_category" ADD VALUE 'business-management-systems';
  ALTER TYPE "public"."enum_enquiries_category" ADD VALUE 'software-development';
  ALTER TYPE "public"."enum_enquiries_category" ADD VALUE 'website-development';
  ALTER TYPE "public"."enum_enquiries_category" ADD VALUE 'it-infrastructure';
  ALTER TYPE "public"."enum_enquiries_category" ADD VALUE 'systems-integration';
  ALTER TYPE "public"."enum_enquiries_category" ADD VALUE 'technology-advisory';
  ALTER TYPE "public"."enum_enquiries_category" ADD VALUE 'opspilot';
  ALTER TYPE "public"."enum_enquiries_category" ADD VALUE 'mova';
  ALTER TABLE "services" ADD COLUMN "note" varchar;
  ALTER TABLE "services" ADD COLUMN "link_label" varchar;
  ALTER TABLE "products" ADD COLUMN "product_category" varchar;
  ALTER TABLE "products" ADD COLUMN "technology_foundation" varchar;
  ALTER TABLE "products" ADD COLUMN "development_position" varchar;
  ALTER TABLE "products" ADD COLUMN "design_principles" varchar;
  ALTER TABLE "products" ADD COLUMN "important_note" varchar;
  ALTER TABLE "projects" ADD COLUMN "project_category" varchar;
  ALTER TABLE "projects" ADD COLUMN "project_status_label" varchar;
  ALTER TABLE "projects" ADD COLUMN "technology" varchar;
  ALTER TABLE "media" ADD COLUMN "_objectkey" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "enquiries" ALTER COLUMN "category" SET DATA TYPE text;
  ALTER TABLE "enquiries" ALTER COLUMN "category" SET DEFAULT 'general'::text;
  DROP TYPE "public"."enum_enquiries_category";
  CREATE TYPE "public"."enum_enquiries_category" AS ENUM('general', 'service-request', 'product-enquiry', 'partnership', 'procurement', 'other');
  ALTER TABLE "enquiries" ALTER COLUMN "category" SET DEFAULT 'general'::"public"."enum_enquiries_category";
  ALTER TABLE "enquiries" ALTER COLUMN "category" SET DATA TYPE "public"."enum_enquiries_category" USING "category"::"public"."enum_enquiries_category";
  ALTER TABLE "services" DROP COLUMN "note";
  ALTER TABLE "services" DROP COLUMN "link_label";
  ALTER TABLE "products" DROP COLUMN "product_category";
  ALTER TABLE "products" DROP COLUMN "technology_foundation";
  ALTER TABLE "products" DROP COLUMN "development_position";
  ALTER TABLE "products" DROP COLUMN "design_principles";
  ALTER TABLE "products" DROP COLUMN "important_note";
  ALTER TABLE "projects" DROP COLUMN "project_category";
  ALTER TABLE "projects" DROP COLUMN "project_status_label";
  ALTER TABLE "projects" DROP COLUMN "technology";
  ALTER TABLE "media" DROP COLUMN "_objectkey";`)
}
