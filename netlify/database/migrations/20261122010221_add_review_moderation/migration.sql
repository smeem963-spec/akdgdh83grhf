ALTER TABLE "store_reviews" ADD COLUMN "status" text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "store_reviews" ADD COLUMN "moderated_by" uuid;--> statement-breakpoint
ALTER TABLE "store_reviews" ADD COLUMN "moderated_at" timestamp with time zone;