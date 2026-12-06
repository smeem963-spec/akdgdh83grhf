CREATE TABLE "store_carts" (
	"session_id" uuid,
	"product_id" integer,
	"quantity" integer NOT NULL,
	"variant" text DEFAULT '' NOT NULL,
	CONSTRAINT "store_carts_pkey" PRIMARY KEY("session_id","product_id")
);
--> statement-breakpoint
CREATE TABLE "store_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"email" text NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "store_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"session_id" uuid NOT NULL,
	"customer_name" text NOT NULL,
	"address" text NOT NULL,
	"phone" text NOT NULL,
	"identity_last_four" text NOT NULL,
	"items" jsonb NOT NULL,
	"total_halalas" integer NOT NULL,
	"pay_mode" text NOT NULL,
	"down_payment_halalas" integer DEFAULT 0 NOT NULL,
	"months" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'awaiting_payment_connection' NOT NULL,
	"idempotency_key" uuid NOT NULL UNIQUE,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "store_preferences" (
	"session_id" uuid PRIMARY KEY,
	"wishlist" jsonb DEFAULT '[]' NOT NULL,
	"addresses" jsonb DEFAULT '[]' NOT NULL,
	"default_address" text DEFAULT '' NOT NULL
);
