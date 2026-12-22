ALTER TABLE "payment_orders" ADD COLUMN "item_type" text DEFAULT 'subscription' NOT NULL;--> statement-breakpoint
ALTER TABLE "payment_orders" ADD COLUMN "course_id" integer;--> statement-breakpoint
ALTER TABLE "payment_orders" ADD CONSTRAINT "chk_payment_orders_item_type" CHECK ("payment_orders"."item_type" IN ('subscription','course'));