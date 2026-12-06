CREATE TABLE "store_cart_coupons" (
	"session_id" uuid PRIMARY KEY,
	"code" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "store_coupons" (
	"code" text PRIMARY KEY,
	"amount" integer NOT NULL,
	"kind" text NOT NULL,
	"minimum_subtotal_halalas" integer DEFAULT 0 NOT NULL,
	"starts_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	CONSTRAINT "store_coupons_code_format" CHECK ("code" ~ '^[A-Z0-9_-]{1,64}$'),
	CONSTRAINT "store_coupons_amount" CHECK ("minimum_subtotal_halalas" >= 0 AND ("kind" = 'fixed' AND "amount" > 0 OR "kind" = 'percent' AND "amount" BETWEEN 1 AND 10000))
);
--> statement-breakpoint
ALTER TABLE "store_orders" ADD COLUMN "coupon_code" text;--> statement-breakpoint
ALTER TABLE "store_orders" ADD COLUMN "discount_halalas" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "store_cart_coupons" ADD CONSTRAINT "store_cart_coupons_code_store_coupons_code_fkey" FOREIGN KEY ("code") REFERENCES "store_coupons"("code") ON DELETE CASCADE;